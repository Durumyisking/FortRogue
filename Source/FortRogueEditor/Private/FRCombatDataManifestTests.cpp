// Copyright Epic Games, Inc. All Rights Reserved.

#include "FRCombatDataManifest.h"

#if WITH_DEV_AUTOMATION_TESTS

#include "FRGameplayTags.h"
#include "Misc/AutomationTest.h"
#include "Misc/PackageName.h"
#include "ProjectileEffects/FRProjectileEffect.h"
#include "ProjectileEffects/FRProjectileSpecEffects.h"

IMPLEMENT_SIMPLE_AUTOMATION_TEST(
	FFRCombatDataManifestRoundTripTest,
	"FortRogue.Editor.CombatDataManifest.RoundTrip",
	EAutomationTestFlags::EditorContext | EAutomationTestFlags::EngineFilter)

bool FFRCombatDataManifestRoundTripTest::RunTest(const FString& Parameters)
{
	FFRWeaponManifestEntry WeaponEntry;
	WeaponEntry.AssetPath = TEXT("/Game/FortRogue/Weapon/WP_ManifestTest");
	WeaponEntry.Weapon.DisplayName = FText::FromString(TEXT("Manifest Test Shell"));
	WeaponEntry.Weapon.Description = FText::FromString(TEXT("Round-trip test weapon."));
	WeaponEntry.Weapon.WeaponTag = FRGameplayTags::Weapon_Shell;
	WeaponEntry.Weapon.Damage = 42.0f;
	WeaponEntry.Weapon.BlastRadius = 177.0f;
	WeaponEntry.Weapon.ProjectilesPerShot = 2;

	FFRProjectileEffectSpec DrillEffect;
	DrillEffect.EffectClass = UFRProjectileEffectDrill::StaticClass();
	FFRProjectileEffectDrillParams DrillParams;
	DrillParams.RadiusBonus = 73.0f;
	DrillParams.RadiusMultiplier = 1.25f;
	DrillEffect.Parameters.InitializeAs(FFRProjectileEffectDrillParams::StaticStruct(), reinterpret_cast<const uint8*>(&DrillParams));
	WeaponEntry.Weapon.ProjectileEffects.Add(DrillEffect);

	FString WeaponJson;
	FString Error;
	TestTrue(TEXT("Weapon manifest serializes"), FFRCombatDataManifest::WriteWeapons({ WeaponEntry }, WeaponJson, Error));
	if (!Error.IsEmpty())
	{
		AddError(Error);
		return false;
	}

	TArray<FFRWeaponManifestEntry> ParsedWeapons;
	TestTrue(TEXT("Weapon manifest parses"), FFRCombatDataManifest::ParseWeapons(WeaponJson, ParsedWeapons, Error));
	if (!Error.IsEmpty() || ParsedWeapons.Num() != 1)
	{
		AddError(Error.IsEmpty() ? TEXT("Expected one parsed weapon") : Error);
		return false;
	}

	const FFRWeaponManifestEntry& ParsedWeapon = ParsedWeapons[0];
	TestEqual(TEXT("Weapon asset path round-trips"), ParsedWeapon.AssetPath, WeaponEntry.AssetPath);
	TestEqual(TEXT("Weapon display name round-trips"), ParsedWeapon.Weapon.DisplayName.ToString(), WeaponEntry.Weapon.DisplayName.ToString());
	TestEqual(TEXT("Weapon damage round-trips"), ParsedWeapon.Weapon.Damage, WeaponEntry.Weapon.Damage);
	TestEqual(TEXT("Weapon projectile count round-trips"), ParsedWeapon.Weapon.ProjectilesPerShot, WeaponEntry.Weapon.ProjectilesPerShot);
	TestEqual(TEXT("Weapon effect count round-trips"), ParsedWeapon.Weapon.ProjectileEffects.Num(), 1);
	if (ParsedWeapon.Weapon.ProjectileEffects.Num() == 1)
	{
		const FFRProjectileEffectDrillParams& ParsedParams = ParsedWeapon.Weapon.ProjectileEffects[0].GetParametersOrDefault<FFRProjectileEffectDrillParams>();
		TestEqual(TEXT("Effect radius bonus round-trips"), ParsedParams.RadiusBonus, DrillParams.RadiusBonus);
		TestEqual(TEXT("Effect radius multiplier round-trips"), ParsedParams.RadiusMultiplier, DrillParams.RadiusMultiplier);
	}
	UFRWeaponDefinition* GeneratedWeapon = NewObject<UFRWeaponDefinition>();
	FFRCombatDataManifest::ApplyWeaponEntry(ParsedWeapon, *GeneratedWeapon);
	TestEqual(TEXT("Parsed weapon applies to a data asset"), GeneratedWeapon->Weapon.Damage, WeaponEntry.Weapon.Damage);

	FFRPerkManifestEntry PerkEntry;
	PerkEntry.AssetPath = TEXT("/Game/FortRogue/DataAsset/Perk/Epic/PK_ManifestTest");
	PerkEntry.DisplayName = FText::FromString(TEXT("Manifest Test Perk"));
	PerkEntry.Description = FText::FromString(TEXT("Round-trip test perk."));
	PerkEntry.PerkTag = FRGameplayTags::Trait_ShotModifier;
	PerkEntry.Rarity = EFRPerkRarity::Epic;

	FFRShotModifierSpec Modifier;
	Modifier.bUseAimAngleRange = true;
	Modifier.MinAimAngle = 60.0f;
	Modifier.MaxAimAngle = 90.0f;
	Modifier.DamageMultiplier = 1.5f;
	FFRProjectileEffectSpec SalvoEffect;
	SalvoEffect.EffectClass = UFRProjectileEffectSalvo::StaticClass();
	FFRProjectileEffectSalvoParams SalvoParams;
	SalvoParams.CountBonus = 2;
	SalvoParams.SalvoInterval = 0.2f;
	SalvoEffect.Parameters.InitializeAs(FFRProjectileEffectSalvoParams::StaticStruct(), reinterpret_cast<const uint8*>(&SalvoParams));
	Modifier.ProjectileEffects.Add(SalvoEffect);
	PerkEntry.ShotModifiers.Add(Modifier);

	FString PerkJson;
	Error.Reset();
	TestTrue(TEXT("Perk manifest serializes"), FFRCombatDataManifest::WritePerks({ PerkEntry }, PerkJson, Error));
	if (!Error.IsEmpty())
	{
		AddError(Error);
		return false;
	}

	TArray<FFRPerkManifestEntry> ParsedPerks;
	TestTrue(TEXT("Perk manifest parses"), FFRCombatDataManifest::ParsePerks(PerkJson, ParsedPerks, Error));
	if (!Error.IsEmpty() || ParsedPerks.Num() != 1 || ParsedPerks[0].ShotModifiers.Num() != 1)
	{
		AddError(Error.IsEmpty() ? TEXT("Expected one parsed perk modifier") : Error);
		return false;
	}

	const FFRShotModifierSpec& ParsedModifier = ParsedPerks[0].ShotModifiers[0];
	TestEqual(TEXT("Perk rarity round-trips"), static_cast<uint8>(ParsedPerks[0].Rarity), static_cast<uint8>(PerkEntry.Rarity));
	TestEqual(TEXT("Modifier minimum angle round-trips"), ParsedModifier.MinAimAngle, Modifier.MinAimAngle);
	TestEqual(TEXT("Modifier damage multiplier round-trips"), ParsedModifier.DamageMultiplier, Modifier.DamageMultiplier);
	TestEqual(TEXT("Modifier effect count round-trips"), ParsedModifier.ProjectileEffects.Num(), 1);
	if (ParsedModifier.ProjectileEffects.Num() == 1)
	{
		const FFRProjectileEffectSalvoParams& ParsedParams = ParsedModifier.ProjectileEffects[0].GetParametersOrDefault<FFRProjectileEffectSalvoParams>();
		TestEqual(TEXT("Salvo count round-trips"), ParsedParams.CountBonus, SalvoParams.CountBonus);
		TestEqual(TEXT("Salvo interval round-trips"), ParsedParams.SalvoInterval, SalvoParams.SalvoInterval);
	}
	UFRPerkDefinition* GeneratedPerk = NewObject<UFRPerkDefinition>();
	Error.Reset();
	TestTrue(TEXT("Parsed perk applies to a data asset"), FFRCombatDataManifest::ApplyPerkEntry(ParsedPerks[0], *GeneratedPerk, Error));
	TestEqual(TEXT("Applied perk keeps its modifier"), GeneratedPerk->ShotModifiers.Num(), 1);
	return true;
}

IMPLEMENT_SIMPLE_AUTOMATION_TEST(
	FFRCombatDataManifestExistingAssetsTest,
	"FortRogue.Editor.CombatDataManifest.ExistingAssetsMatch",
	EAutomationTestFlags::EditorContext | EAutomationTestFlags::EngineFilter)

bool FFRCombatDataManifestExistingAssetsTest::RunTest(const FString& Parameters)
{
	FString Error;
	TArray<FFRWeaponManifestEntry> ManifestWeapons;
	if (!FFRCombatDataManifest::LoadWeaponsFromFile(FFRCombatDataManifest::GetWeaponsFilePath(), ManifestWeapons, Error))
	{
		AddError(Error);
		return false;
	}

	TArray<FFRWeaponManifestEntry> AssetWeapons;
	for (const FFRWeaponManifestEntry& Entry : ManifestWeapons)
	{
		const FString AssetName = FPackageName::GetLongPackageAssetName(Entry.AssetPath);
		const FString ObjectPath = FString::Printf(TEXT("%s.%s"), *Entry.AssetPath, *AssetName);
		const UFRWeaponDefinition* WeaponDefinition = LoadObject<UFRWeaponDefinition>(nullptr, *ObjectPath);
		if (!WeaponDefinition)
		{
			AddError(FString::Printf(TEXT("Could not load weapon asset %s"), *Entry.AssetPath));
			return false;
		}
		AssetWeapons.Add(FFRCombatDataManifest::MakeWeaponEntry(Entry.AssetPath, *WeaponDefinition));
	}

	FString ManifestWeaponJson;
	FString AssetWeaponJson;
	if (!FFRCombatDataManifest::WriteWeapons(ManifestWeapons, ManifestWeaponJson, Error)
		|| !FFRCombatDataManifest::WriteWeapons(AssetWeapons, AssetWeaponJson, Error))
	{
		AddError(Error);
		return false;
	}
	TestEqual(TEXT("Weapons manifest matches current weapon assets"), ManifestWeaponJson, AssetWeaponJson);

	TArray<FFRPerkManifestEntry> ManifestPerks;
	if (!FFRCombatDataManifest::LoadPerksFromFile(FFRCombatDataManifest::GetPerksFilePath(), ManifestPerks, Error))
	{
		AddError(Error);
		return false;
	}

	TArray<FFRPerkManifestEntry> AssetPerks;
	for (const FFRPerkManifestEntry& Entry : ManifestPerks)
	{
		const FString AssetName = FPackageName::GetLongPackageAssetName(Entry.AssetPath);
		const FString ObjectPath = FString::Printf(TEXT("%s.%s"), *Entry.AssetPath, *AssetName);
		const UFRPerkDefinition* PerkDefinition = LoadObject<UFRPerkDefinition>(nullptr, *ObjectPath);
		if (!PerkDefinition)
		{
			AddError(FString::Printf(TEXT("Could not load perk asset %s"), *Entry.AssetPath));
			return false;
		}
		AssetPerks.Add(FFRCombatDataManifest::MakePerkEntry(Entry.AssetPath, *PerkDefinition));
	}

	FString ManifestPerkJson;
	FString AssetPerkJson;
	if (!FFRCombatDataManifest::WritePerks(ManifestPerks, ManifestPerkJson, Error)
		|| !FFRCombatDataManifest::WritePerks(AssetPerks, AssetPerkJson, Error))
	{
		AddError(Error);
		return false;
	}
	TestEqual(TEXT("Perks manifest matches current perk assets"), ManifestPerkJson, AssetPerkJson);
	return true;
}

#endif
