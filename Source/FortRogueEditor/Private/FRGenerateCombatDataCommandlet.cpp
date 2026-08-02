// Copyright Epic Games, Inc. All Rights Reserved.

#include "FRGenerateCombatDataCommandlet.h"

#include "FRCombatDataManifest.h"

#include "Characters/FRCharacterDefinition.h"
#include "Combat/FRBattleCamera.h"
#include "Combat/FRBattleCharacter.h"
#include "Combat/FRTerrainMapDefinition.h"
#include "Combat/FRDestructibleTerrain.h"
#include "Perks/FRPerkDefinition.h"
#include "Rewards/FRRewardGrant.h"
#include "Game/FRGameModeDataAsset.h"
#include "Blueprint/UserWidget.h"
#include "HAL/FileManager.h"
#include "Misc/CommandLine.h"
#include "Misc/PackageName.h"
#include "Misc/Parse.h"
#include "Misc/Paths.h"
#include "PaperFlipbook.h"
#include "Run/FRDefaultLoadoutDefinition.h"
#include "Run/FRStageRunDefinition.h"
#include "UObject/Package.h"
#include "UObject/SavePackage.h"
#include "Weapons/FRWeaponDefinition.h"
#include "AssetRegistry/ARFilter.h"
#include "AssetRegistry/AssetRegistryModule.h"
#include "AssetRegistry/IAssetRegistry.h"
#include "Camera/CameraActor.h"
#include "Engine/World.h"
#include "Modules/ModuleManager.h"

namespace
{
constexpr const TCHAR* WeaponPath = TEXT("/Game/FortRogue/Weapon");
constexpr const TCHAR* CharacterPath = TEXT("/Game/FortRogue/DataAsset/Character");
constexpr const TCHAR* LoadoutPath = TEXT("/Game/FortRogue/Loadout");
constexpr const TCHAR* MapPath = TEXT("/Game/FortRogue/Map");
constexpr const TCHAR* RunPath = TEXT("/Game/FortRogue/Run");
constexpr const TCHAR* ModePath = TEXT("/Game/FortRogue/DataAsset/Global");

template <typename AssetType>
AssetType* LoadOrCreateDataAssetAtPath(const FString& LongPackageName)
{
	const FString AssetName = FPackageName::GetLongPackageAssetName(LongPackageName);
	const FString ObjectPath = FString::Printf(TEXT("%s.%s"), *LongPackageName, *AssetName);
	if (AssetType* ExistingAsset = LoadObject<AssetType>(nullptr, *ObjectPath))
	{
		return ExistingAsset;
	}

	UPackage* Package = CreatePackage(*LongPackageName);
	if (!Package)
	{
		return nullptr;
	}

	AssetType* NewAsset = NewObject<AssetType>(Package, AssetType::StaticClass(), FName(*AssetName), RF_Public | RF_Standalone | RF_Transactional);
	if (NewAsset)
	{
		FAssetRegistryModule::AssetCreated(NewAsset);
		Package->MarkPackageDirty();
	}
	return NewAsset;
}

template <typename AssetType>
AssetType* LoadOrCreateDataAsset(const TCHAR* PackagePath, const TCHAR* AssetName)
{
	return LoadOrCreateDataAssetAtPath<AssetType>(FString::Printf(TEXT("%s/%s"), PackagePath, AssetName));
}

bool SaveDataAsset(UObject* Asset)
{
	if (!Asset)
	{
		return false;
	}

	UPackage* Package = Asset->GetOutermost();
	const FString PackageFileName = FPackageName::LongPackageNameToFilename(Package->GetName(), FPackageName::GetAssetPackageExtension());
	IFileManager::Get().MakeDirectory(*FPaths::GetPath(PackageFileName), true);

	FSavePackageArgs SaveArgs;
	SaveArgs.TopLevelFlags = RF_Public | RF_Standalone;
	SaveArgs.SaveFlags = SAVE_NoError;
	return UPackage::SavePackage(Package, Asset, *PackageFileName, SaveArgs);
}

UPaperFlipbook* LoadFlipbook(const TCHAR* AssetName)
{
	const FString ObjectPath = FString::Printf(TEXT("/Game/FortRogue/Character/GeneratedSprites/%s.%s"), AssetName, AssetName);
	return LoadObject<UPaperFlipbook>(nullptr, *ObjectPath);
}

/** <캐릭터 폴더 이름 소문자>_<애니>_flipbook 규칙으로 상태별 플립북 세트를 로드합니다. 없는 애니는 비워 둡니다. */
FFRCharacterAnimationSet LoadAnimationSet(const TCHAR* CharacterName)
{
	FFRCharacterAnimationSet AnimationSet;
	AnimationSet.Idle = LoadFlipbook(*FString::Printf(TEXT("%s_idle_flipbook"), CharacterName));
	AnimationSet.Move = LoadFlipbook(*FString::Printf(TEXT("%s_move_flipbook"), CharacterName));
	AnimationSet.Shoot = LoadFlipbook(*FString::Printf(TEXT("%s_shoot_flipbook"), CharacterName));
	AnimationSet.Special = LoadFlipbook(*FString::Printf(TEXT("%s_special_flipbook"), CharacterName));
	AnimationSet.Hurt = LoadFlipbook(*FString::Printf(TEXT("%s_hurt_flipbook"), CharacterName));
	return AnimationSet;
}

void ConfigureCharacter(UFRCharacterDefinition* CharacterDefinition, const FText& DisplayName, const FText& Description, UFRWeaponDefinition* BasicAttack, UFRWeaponDefinition* SpecialAttack, bool bCanUseSpecialAttack, float MaxHealth, float BonusDamage, float MaxMoveBudget, UPaperFlipbook* BodyFlipbook, const FFRCharacterAnimationSet& AnimationSet = FFRCharacterAnimationSet())
{
	if (!CharacterDefinition)
	{
		return;
	}

	CharacterDefinition->Modify();
	CharacterDefinition->DisplayName = DisplayName;
	CharacterDefinition->Description = Description;
	CharacterDefinition->BodyFlipbook = AnimationSet.Idle ? AnimationSet.Idle.Get() : BodyFlipbook;
	CharacterDefinition->AnimationSet = AnimationSet;
	// 512px 셀 원본(200uu)은 전장에 비해 너무 커서 절반 크기로 내립니다. 피격 판정은 이 스케일을 따라갑니다.
	CharacterDefinition->SpriteScale = 0.5f;
	CharacterDefinition->MaxHealth = MaxHealth;
	CharacterDefinition->BonusDamage = BonusDamage;
	CharacterDefinition->MaxMoveBudget = MaxMoveBudget;
	CharacterDefinition->ShotPowerMultiplier = 1.0f;
	CharacterDefinition->BasicAttackDefinition = BasicAttack;
	CharacterDefinition->SpecialAttackDefinition = SpecialAttack;
	CharacterDefinition->bCanUseSpecialAttack = bCanUseSpecialAttack;
	CharacterDefinition->WeaponLoadout.Reset();
	CharacterDefinition->MarkPackageDirty();
}

FFRRewardChoice MakeWeaponReward(UObject* Outer, UFRWeaponDefinition* WeaponDefinition)
{
	FFRRewardChoice Reward;
	Reward.RewardWeight = 1.0f;
	Reward.bOfferOncePerRun = true;
	if (WeaponDefinition)
	{
		Reward.DisplayName = WeaponDefinition->Weapon.DisplayName;
		Reward.Description = WeaponDefinition->Weapon.Description;
		Reward.RewardTag = WeaponDefinition->Weapon.WeaponTag;
	}

	UFRRewardGrant_Weapon* WeaponGrant = NewObject<UFRRewardGrant_Weapon>(Outer, NAME_None, RF_Transactional);
	WeaponGrant->WeaponDefinition = WeaponDefinition;
	Reward.Grants.Add(WeaponGrant);
	return Reward;
}
TArray<UObject*> ConfigureGameFlowModeDataAssets(UFRCharacterDefinition* Cannon, UFRStageRunDefinition* DefaultRun, UFRTerrainMapDefinition* TestMap, const TArray<UFRCharacterDefinition*>& SelectableCharacters)
{
	UFRGameModeDataAsset* MainMenuMode = LoadOrCreateDataAsset<UFRGameModeDataAsset>(ModePath, TEXT("DA_MainMenuMode"));
	if (MainMenuMode)
	{
		MainMenuMode->Modify();
		MainMenuMode->ModeName = TEXT("MainMenu");
		MainMenuMode->DisplayName = FText::FromString(TEXT("Main Menu"));
		MainMenuMode->Level = TSoftObjectPtr<UWorld>(FSoftObjectPath(TEXT("/Game/FortRogue/Level/GameLevel.GameLevel")));
		MainMenuMode->HUDWidgetClass = TSoftClassPtr<UUserWidget>(FSoftObjectPath(TEXT("/Game/FortRogue/Widget/MainMenu/WBP_MainMenuHUD.WBP_MainMenuHUD_C")));
		MainMenuMode->InputMode = EFRGameFlowInputMode::UIOnly;
		MainMenuMode->bShowMouseCursor = true;
		// 메인메뉴의 GameStartButton은 바로 게임을 시작하지 않고 캐릭터 선택 화면으로 넘어갑니다.
		MainMenuMode->StartMainGameButtonName = NAME_None;
		MainMenuMode->OpenCharacterSelectButtonName = TEXT("GameStartButton");
		MainMenuMode->EntryPawnClass = nullptr;
		MainMenuMode->bStartBattleOnEnter = false;
		MainMenuMode->MarkPackageDirty();
	}

	UFRGameModeDataAsset* CharacterSelectMode = LoadOrCreateDataAsset<UFRGameModeDataAsset>(ModePath, TEXT("DA_CharacterSelectMode"));
	if (CharacterSelectMode)
	{
		CharacterSelectMode->Modify();
		CharacterSelectMode->ModeName = TEXT("CharacterSelect");
		CharacterSelectMode->DisplayName = FText::FromString(TEXT("Character Select"));
		CharacterSelectMode->Level = TSoftObjectPtr<UWorld>(FSoftObjectPath(TEXT("/Game/FortRogue/Level/GameLevel.GameLevel")));
		CharacterSelectMode->HUDWidgetClass = TSoftClassPtr<UUserWidget>(FSoftObjectPath(TEXT("/Game/FortRogue/Widget/CharacterSelect/WBP_CharacterSelectHUD.WBP_CharacterSelectHUD_C")));
		CharacterSelectMode->InputMode = EFRGameFlowInputMode::UIOnly;
		CharacterSelectMode->bShowMouseCursor = true;
		// 게임 시작 버튼은 위젯이 직접 처리합니다(선택한 캐릭터 기록 후 메인 게임 시작).
		CharacterSelectMode->StartMainGameButtonName = NAME_None;
		CharacterSelectMode->OpenCharacterSelectButtonName = NAME_None;
		CharacterSelectMode->EntryPawnClass = nullptr;
		CharacterSelectMode->bStartBattleOnEnter = false;
		CharacterSelectMode->SelectableCharacterDefinitions.Reset();
		for (UFRCharacterDefinition* SelectableCharacter : SelectableCharacters)
		{
			if (SelectableCharacter)
			{
				CharacterSelectMode->SelectableCharacterDefinitions.Add(SelectableCharacter);
			}
		}
		CharacterSelectMode->MarkPackageDirty();
	}

	UFRGameModeDataAsset* MainGameMode = LoadOrCreateDataAsset<UFRGameModeDataAsset>(ModePath, TEXT("DA_MainGameMode"));
	if (MainGameMode)
	{
		MainGameMode->Modify();
		MainGameMode->ModeName = TEXT("MainGame");
		MainGameMode->DisplayName = FText::FromString(TEXT("Main Game"));
		MainGameMode->Level = TSoftObjectPtr<UWorld>(FSoftObjectPath(TEXT("/Game/FortRogue/Level/GameLevel.GameLevel")));
		MainGameMode->HUDWidgetClass = TSoftClassPtr<UUserWidget>(FSoftObjectPath(TEXT("/Game/FortRogue/Widget/MainGame/WBP_MainGameHUD.WBP_MainGameHUD_C")));
		MainGameMode->InputMode = EFRGameFlowInputMode::GameAndUI;
		MainGameMode->bShowMouseCursor = true;
		MainGameMode->StartMainGameButtonName = NAME_None;
		MainGameMode->EntryPawnClass = AFRBattleCharacter::StaticClass();
		MainGameMode->PlayerCharacterClass = AFRBattleCharacter::StaticClass();
		MainGameMode->EnemyCharacterClass = AFRBattleCharacter::StaticClass();
		MainGameMode->TerrainClass = AFRDestructibleTerrain::StaticClass();
		MainGameMode->CameraClass = AFRBattleCamera::StaticClass();
		MainGameMode->PlayerDefinition = Cannon;
		MainGameMode->StageRunDefinition = DefaultRun;
		MainGameMode->TerrainMapDefinition = TestMap;
		MainGameMode->bStartBattleOnEnter = true;
		MainGameMode->MarkPackageDirty();
	}

	return { MainMenuMode, CharacterSelectMode, MainGameMode };
}

int32 GenerateGameFlowModeDataAssetsOnly()
{
	UFRCharacterDefinition* Cannon = LoadOrCreateDataAsset<UFRCharacterDefinition>(CharacterPath, TEXT("CD_Cannon"));
	UFRCharacterDefinition* Bandit = LoadOrCreateDataAsset<UFRCharacterDefinition>(CharacterPath, TEXT("CD_Bandit"));
	UFRCharacterDefinition* Miner = LoadOrCreateDataAsset<UFRCharacterDefinition>(CharacterPath, TEXT("CD_Miner"));
	UFRCharacterDefinition* Engineer = LoadOrCreateDataAsset<UFRCharacterDefinition>(CharacterPath, TEXT("CD_Engineer"));
	UFRTerrainMapDefinition* TestMap = LoadOrCreateDataAsset<UFRTerrainMapDefinition>(MapPath, TEXT("TestMapDefinition"));
	UFRStageRunDefinition* DefaultRun = LoadOrCreateDataAsset<UFRStageRunDefinition>(RunPath, TEXT("DA_DefaultStageRun"));

	bool bSavedAll = true;
	for (UObject* Asset : ConfigureGameFlowModeDataAssets(Cannon, DefaultRun, TestMap, { Cannon, Bandit, Miner, Engineer }))
	{
		bSavedAll &= SaveDataAsset(Asset);
	}

	UE_LOG(LogTemp, Display, TEXT("Generated FR game flow mode data assets. SavedAll=%s"), bSavedAll ? TEXT("true") : TEXT("false"));
	return bSavedAll ? 0 : 1;
}

int32 ExportCombatDataManifests()
{
	IAssetRegistry& AssetRegistry = FModuleManager::LoadModuleChecked<FAssetRegistryModule>(TEXT("AssetRegistry")).Get();

	FARFilter WeaponFilter;
	WeaponFilter.PackagePaths.Add(FName(WeaponPath));
	WeaponFilter.ClassPaths.Add(UFRWeaponDefinition::StaticClass()->GetClassPathName());
	WeaponFilter.bRecursivePaths = true;
	WeaponFilter.bRecursiveClasses = false;
	TArray<FAssetData> WeaponAssets;
	AssetRegistry.GetAssets(WeaponFilter, WeaponAssets);
	WeaponAssets.Sort([](const FAssetData& Left, const FAssetData& Right)
	{
		return Left.PackageName.LexicalLess(Right.PackageName);
	});

	TArray<FFRWeaponManifestEntry> WeaponEntries;
	for (const FAssetData& AssetData : WeaponAssets)
	{
		const UFRWeaponDefinition* WeaponDefinition = Cast<UFRWeaponDefinition>(AssetData.GetAsset());
		if (!WeaponDefinition)
		{
			UE_LOG(LogTemp, Error, TEXT("Could not load weapon asset %s for manifest export."), *AssetData.PackageName.ToString());
			return 1;
		}
		WeaponEntries.Add(FFRCombatDataManifest::MakeWeaponEntry(AssetData.PackageName.ToString(), *WeaponDefinition));
	}

	FARFilter PerkFilter;
	PerkFilter.PackagePaths.Add(FName(TEXT("/Game/FortRogue/DataAsset/Perk")));
	PerkFilter.ClassPaths.Add(UFRPerkDefinition::StaticClass()->GetClassPathName());
	PerkFilter.bRecursivePaths = true;
	PerkFilter.bRecursiveClasses = false;
	TArray<FAssetData> PerkAssets;
	AssetRegistry.GetAssets(PerkFilter, PerkAssets);
	PerkAssets.Sort([](const FAssetData& Left, const FAssetData& Right)
	{
		return Left.PackageName.LexicalLess(Right.PackageName);
	});

	TArray<FFRPerkManifestEntry> PerkEntries;
	for (const FAssetData& AssetData : PerkAssets)
	{
		const UFRPerkDefinition* PerkDefinition = Cast<UFRPerkDefinition>(AssetData.GetAsset());
		if (!PerkDefinition)
		{
			UE_LOG(LogTemp, Error, TEXT("Could not load perk asset %s for manifest export."), *AssetData.PackageName.ToString());
			return 1;
		}
		PerkEntries.Add(FFRCombatDataManifest::MakePerkEntry(AssetData.PackageName.ToString(), *PerkDefinition));
	}

	FString Error;
	if (!FFRCombatDataManifest::SaveWeaponsToFile(FFRCombatDataManifest::GetWeaponsFilePath(), WeaponEntries, Error)
		|| !FFRCombatDataManifest::SavePerksToFile(FFRCombatDataManifest::GetPerksFilePath(), PerkEntries, Error))
	{
		UE_LOG(LogTemp, Error, TEXT("Combat data manifest export failed: %s"), *Error);
		return 1;
	}

	UE_LOG(LogTemp, Display, TEXT("Exported combat data manifests: %d weapons, %d perks."), WeaponEntries.Num(), PerkEntries.Num());
	return 0;
}
}

UFRGenerateCombatDataCommandlet::UFRGenerateCombatDataCommandlet()
{
	IsClient = false;
	IsEditor = true;
	IsServer = false;
	LogToConsole = true;
}

int32 UFRGenerateCombatDataCommandlet::Main(const FString& Params)
{
	if (Params.Contains(TEXT("ExportManifests"), ESearchCase::IgnoreCase) || FParse::Param(FCommandLine::Get(), TEXT("ExportManifests")))
	{
		return ExportCombatDataManifests();
	}
	if (Params.Contains(TEXT("GameFlowOnly"), ESearchCase::IgnoreCase) || FParse::Param(FCommandLine::Get(), TEXT("GameFlowOnly")))
	{
		return GenerateGameFlowModeDataAssetsOnly();
	}

	FString ManifestError;
	TArray<FFRWeaponManifestEntry> WeaponEntries;
	TArray<FFRPerkManifestEntry> PerkEntries;
	if (!FFRCombatDataManifest::LoadWeaponsFromFile(FFRCombatDataManifest::GetWeaponsFilePath(), WeaponEntries, ManifestError)
		|| !FFRCombatDataManifest::LoadPerksFromFile(FFRCombatDataManifest::GetPerksFilePath(), PerkEntries, ManifestError))
	{
		UE_LOG(LogTemp, Error, TEXT("Combat data manifest load failed: %s"), *ManifestError);
		return 1;
	}

	TArray<UObject*> ManifestAssets;
	TMap<FString, UFRWeaponDefinition*> WeaponsByPath;
	for (const FFRWeaponManifestEntry& Entry : WeaponEntries)
	{
		UFRWeaponDefinition* WeaponDefinition = LoadOrCreateDataAssetAtPath<UFRWeaponDefinition>(Entry.AssetPath);
		if (!WeaponDefinition)
		{
			UE_LOG(LogTemp, Error, TEXT("Could not create weapon asset %s."), *Entry.AssetPath);
			return 1;
		}
		WeaponDefinition->Modify();
		FFRCombatDataManifest::ApplyWeaponEntry(Entry, *WeaponDefinition);
		WeaponDefinition->MarkPackageDirty();
		WeaponsByPath.Add(Entry.AssetPath, WeaponDefinition);
		ManifestAssets.Add(WeaponDefinition);
	}

	for (const FFRPerkManifestEntry& Entry : PerkEntries)
	{
		UFRPerkDefinition* PerkDefinition = LoadOrCreateDataAssetAtPath<UFRPerkDefinition>(Entry.AssetPath);
		if (!PerkDefinition)
		{
			UE_LOG(LogTemp, Error, TEXT("Could not create perk asset %s."), *Entry.AssetPath);
			return 1;
		}
		PerkDefinition->Modify();
		if (!FFRCombatDataManifest::ApplyPerkEntry(Entry, *PerkDefinition, ManifestError))
		{
			UE_LOG(LogTemp, Error, TEXT("Could not apply perk manifest entry: %s"), *ManifestError);
			return 1;
		}
		PerkDefinition->MarkPackageDirty();
		ManifestAssets.Add(PerkDefinition);
	}

	UFRWeaponDefinition* BasicShell = WeaponsByPath.FindRef(FString::Printf(TEXT("%s/WP_BasicShell"), WeaponPath));
	UFRWeaponDefinition* CannonSpecial = WeaponsByPath.FindRef(FString::Printf(TEXT("%s/WP_CannonSpecial"), WeaponPath));
	UFRWeaponDefinition* BanditSpecial = WeaponsByPath.FindRef(FString::Printf(TEXT("%s/WP_BanditSpecial"), WeaponPath));
	UFRWeaponDefinition* MinerSpecial = WeaponsByPath.FindRef(FString::Printf(TEXT("%s/WP_MinerSpecial"), WeaponPath));
	UFRWeaponDefinition* EngineerSpecial = WeaponsByPath.FindRef(FString::Printf(TEXT("%s/WP_EngineerSpecial"), WeaponPath));
	if (!BasicShell || !CannonSpecial || !BanditSpecial || !MinerSpecial || !EngineerSpecial)
	{
		UE_LOG(LogTemp, Error, TEXT("Weapons.json must contain the five character loadout weapons."));
		return 1;
	}

	UFRCharacterDefinition* Cannon = LoadOrCreateDataAsset<UFRCharacterDefinition>(CharacterPath, TEXT("CD_Cannon"));
	UFRCharacterDefinition* Bandit = LoadOrCreateDataAsset<UFRCharacterDefinition>(CharacterPath, TEXT("CD_Bandit"));
	UFRCharacterDefinition* Miner = LoadOrCreateDataAsset<UFRCharacterDefinition>(CharacterPath, TEXT("CD_Miner"));
	UFRCharacterDefinition* Engineer = LoadOrCreateDataAsset<UFRCharacterDefinition>(CharacterPath, TEXT("CD_Engineer"));
	UFRCharacterDefinition* EnemyGrunt = LoadOrCreateDataAsset<UFRCharacterDefinition>(CharacterPath, TEXT("CD_EnemyGrunt"));
	UFRCharacterDefinition* EnemyMarauder = LoadOrCreateDataAsset<UFRCharacterDefinition>(CharacterPath, TEXT("CD_EnemyMarauder"));

	ConfigureCharacter(Cannon, FText::FromString(TEXT("Cannon")), FText::FromString(TEXT("Tough frontline artillery. Extra health and bonus damage on every shot, with a pinpoint high-damage special.")), BasicShell, CannonSpecial, true, 115.0f, 4.0f, 390.0f, LoadFlipbook(TEXT("cannon_tank_flipbook")), LoadAnimationSet(TEXT("cannon")));
	ConfigureCharacter(Bandit, FText::FromString(TEXT("Bandit")), FText::FromString(TEXT("Fragile but fast skirmisher. Covers the most ground per turn and scatters nine shells at once with its special.")), BasicShell, BanditSpecial, true, 90.0f, 0.0f, 455.0f, LoadFlipbook(TEXT("multi_missile_tank_flipbook")), LoadAnimationSet(TEXT("bandit")));
	ConfigureCharacter(Miner, FText::FromString(TEXT("Miner")), FText::FromString(TEXT("Terrain specialist. The drill shot digs deep into the ground, opening tunnels toward buried enemies.")), BasicShell, MinerSpecial, true, 105.0f, 0.0f, 405.0f, LoadFlipbook(TEXT("missile_tank_flipbook")), LoadAnimationSet(TEXT("miner")));
	ConfigureCharacter(Engineer, FText::FromString(TEXT("Engineer")), FText::FromString(TEXT("Battlefield shaper. Raises terrain pillars with the special shot to build cover or block enemy fire.")), BasicShell, EngineerSpecial, true, 100.0f, 0.0f, 420.0f, LoadFlipbook(TEXT("laser_tank_flipbook")), LoadAnimationSet(TEXT("engineer")));
	ConfigureCharacter(EnemyGrunt, FText::FromString(TEXT("Enemy Grunt")), FText::GetEmpty(), BasicShell, nullptr, false, 75.0f, 0.0f, 360.0f, LoadFlipbook(TEXT("crossbow_tank_flipbook")), LoadAnimationSet(TEXT("bandit")));
	ConfigureCharacter(EnemyMarauder, FText::FromString(TEXT("Enemy Marauder")), FText::GetEmpty(), BasicShell, BanditSpecial, true, 85.0f, 0.0f, 430.0f, LoadFlipbook(TEXT("multi_missile_tank_flipbook")), LoadAnimationSet(TEXT("miner")));

	UFRDefaultLoadoutDefinition* DefaultLoadout = LoadOrCreateDataAsset<UFRDefaultLoadoutDefinition>(LoadoutPath, TEXT("DA_DefaultLoadout"));
	if (DefaultLoadout)
	{
		DefaultLoadout->Modify();
		DefaultLoadout->WeaponDefinitions.Reset();
		DefaultLoadout->WeaponDefinitions.Add(BasicShell);
		DefaultLoadout->ItemDefinitions.Reset();
		DefaultLoadout->MarkPackageDirty();
	}

	UFRTerrainMapDefinition* TestMap = LoadOrCreateDataAsset<UFRTerrainMapDefinition>(MapPath, TEXT("TestMapDefinition"));
	if (TestMap)
	{
		TestMap->Modify();
		// 캐릭터가 작아진 만큼 시작 거리를 벌려 포물선 조준이 의미 있는 간격을 만듭니다.
		TestMap->PlayerSpawnLocal = FVector(-800.0f, 0.0f, TestMap->CellsZ * TestMap->CellSize + 80.0f);
		TestMap->EnemySpawnLocal = FVector(800.0f, 0.0f, TestMap->CellsZ * TestMap->CellSize + 80.0f);
		TestMap->EnemyPlacements.Reset();

		FFREnemyPlacement GruntPlacement;
		GruntPlacement.CharacterDefinition = EnemyGrunt;
		GruntPlacement.SpawnLocal = FVector(650.0f, 0.0f, TestMap->CellsZ * TestMap->CellSize + 80.0f);
		GruntPlacement.bUseSpecialAttack = false;
		TestMap->EnemyPlacements.Add(GruntPlacement);

		FFREnemyPlacement MarauderPlacement;
		MarauderPlacement.CharacterDefinition = EnemyMarauder;
		MarauderPlacement.SpawnLocal = FVector(1000.0f, 0.0f, TestMap->CellsZ * TestMap->CellSize + 80.0f);
		MarauderPlacement.bUseSpecialAttack = true;
		TestMap->EnemyPlacements.Add(MarauderPlacement);
		TestMap->MarkPackageDirty();
	}

	UFRStageRunDefinition* DefaultRun = LoadOrCreateDataAsset<UFRStageRunDefinition>(RunPath, TEXT("DA_DefaultStageRun"));
	if (DefaultRun)
	{
		DefaultRun->Modify();
		DefaultRun->DefaultTerrainMapDefinition = TestMap;
		DefaultRun->DefaultLoadoutDefinition = DefaultLoadout;
		DefaultRun->EnemyDefinitionPool.Reset();
		DefaultRun->EnemyDefinitionPool.Add(EnemyGrunt);
		DefaultRun->EnemyDefinitionPool.Add(EnemyMarauder);
		DefaultRun->RewardPool.Reset();
		DefaultRun->RewardPool.Add(MakeWeaponReward(DefaultRun, CannonSpecial));
		DefaultRun->RewardPool.Add(MakeWeaponReward(DefaultRun, BanditSpecial));
		DefaultRun->RewardPool.Add(MakeWeaponReward(DefaultRun, MinerSpecial));
		DefaultRun->RewardPool.Add(MakeWeaponReward(DefaultRun, EngineerSpecial));
		DefaultRun->MarkPackageDirty();
	}

	TArray<UObject*> ModeAssets = ConfigureGameFlowModeDataAssets(Cannon, DefaultRun, TestMap, { Cannon, Bandit, Miner, Engineer });
	TArray<UObject*> AssetsToSave = ManifestAssets;
	AssetsToSave.Append({
		Cannon, Bandit, Miner, Engineer, EnemyGrunt, EnemyMarauder,
		DefaultLoadout, TestMap, DefaultRun
	});
	AssetsToSave.Append(ModeAssets);

	bool bSavedAll = true;
	for (UObject* Asset : AssetsToSave)
	{
		bSavedAll &= SaveDataAsset(Asset);
	}

	UE_LOG(LogTemp, Display, TEXT("Generated FR combat data assets. SavedAll=%s"), bSavedAll ? TEXT("true") : TEXT("false"));
	return bSavedAll ? 0 : 1;
}
