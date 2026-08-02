// Copyright Epic Games, Inc. All Rights Reserved.

#include "FRCombatDataManifest.h"

#include "AbilitySystem/FRAbilitySet.h"
#include "Combat/FRProjectile.h"
#include "Dom/JsonObject.h"
#include "HAL/FileManager.h"
#include "JsonObjectConverter.h"
#include "Misc/FileHelper.h"
#include "Misc/PackageName.h"
#include "Misc/Paths.h"
#include "Policies/PrettyJsonPrintPolicy.h"
#include "ProjectileEffects/FRProjectileEffect.h"
#include "Serialization/JsonReader.h"
#include "Serialization/JsonSerializer.h"
#include "Serialization/JsonWriter.h"

namespace
{
constexpr const TCHAR* WeaponAssetRoot = TEXT("/Game/FortRogue/Weapon");
constexpr const TCHAR* PerkAssetRoot = TEXT("/Game/FortRogue/DataAsset/Perk");

bool Fail(FString& OutError, const FString& Message)
{
	OutError = Message;
	return false;
}

bool ReadRequiredString(const TSharedRef<FJsonObject>& Object, const TCHAR* FieldName, const FString& Context, FString& OutValue, FString& OutError)
{
	if (!Object->TryGetStringField(FieldName, OutValue) || OutValue.IsEmpty())
	{
		return Fail(OutError, FString::Printf(TEXT("%s is missing non-empty '%s'"), *Context, FieldName));
	}
	return true;
}

bool ValidateAssetPath(const FString& AssetPath, const TCHAR* ExpectedRoot, const FString& Context, FString& OutError)
{
	if (!AssetPath.StartsWith(FString(ExpectedRoot) + TEXT("/")) || !FPackageName::IsValidLongPackageName(AssetPath))
	{
		return Fail(OutError, FString::Printf(TEXT("%s has invalid assetPath '%s'; expected a package below %s"), *Context, *AssetPath, ExpectedRoot));
	}
	return true;
}

bool ReadTag(const FString& TagString, const FString& Context, FGameplayTag& OutTag, FString& OutError)
{
	if (TagString.IsEmpty())
	{
		OutTag = FGameplayTag();
		return true;
	}

	OutTag = FGameplayTag::RequestGameplayTag(FName(*TagString), false);
	if (!OutTag.IsValid())
	{
		return Fail(OutError, FString::Printf(TEXT("%s references unknown gameplay tag '%s'"), *Context, *TagString));
	}
	return true;
}

bool ReadRequiredTag(const TSharedRef<FJsonObject>& Object, const TCHAR* FieldName, const FString& Context, FGameplayTag& OutTag, FString& OutError)
{
	FString TagString;
	return ReadRequiredString(Object, FieldName, Context, TagString, OutError)
		&& ReadTag(TagString, Context + TEXT(".") + FieldName, OutTag, OutError);
}

bool ReadOptionalTag(const TSharedRef<FJsonObject>& Object, const TCHAR* FieldName, const FString& Context, FGameplayTag& OutTag, FString& OutError)
{
	FString TagString;
	if (!Object->TryGetStringField(FieldName, TagString))
	{
		OutTag = FGameplayTag();
		return true;
	}
	return ReadTag(TagString, Context + TEXT(".") + FieldName, OutTag, OutError);
}

bool ReadTagContainer(const TSharedRef<FJsonObject>& Object, const TCHAR* FieldName, const FString& Context, FGameplayTagContainer& OutTags, FString& OutError)
{
	OutTags.Reset();
	const TArray<TSharedPtr<FJsonValue>>* Values = nullptr;
	if (!Object->TryGetArrayField(FieldName, Values))
	{
		return true;
	}

	for (int32 Index = 0; Index < Values->Num(); ++Index)
	{
		FString TagString;
		if (!(*Values)[Index].IsValid() || !(*Values)[Index]->TryGetString(TagString))
		{
			return Fail(OutError, FString::Printf(TEXT("%s.%s[%d] must be a gameplay tag string"), *Context, FieldName, Index));
		}

		FGameplayTag Tag;
		if (!ReadTag(TagString, FString::Printf(TEXT("%s.%s[%d]"), *Context, FieldName, Index), Tag, OutError))
		{
			return false;
		}
		if (Tag.IsValid())
		{
			OutTags.AddTag(Tag);
		}
	}
	return true;
}

TArray<TSharedPtr<FJsonValue>> WriteTagContainer(const FGameplayTagContainer& Tags)
{
	TArray<FGameplayTag> SortedTags;
	Tags.GetGameplayTagArray(SortedTags);
	SortedTags.Sort([](const FGameplayTag& Left, const FGameplayTag& Right)
	{
		return Left.ToString() < Right.ToString();
	});

	TArray<TSharedPtr<FJsonValue>> Values;
	for (const FGameplayTag& Tag : SortedTags)
	{
		Values.Add(MakeShared<FJsonValueString>(Tag.ToString()));
	}
	return Values;
}

void ReadOptionalNumber(const TSharedRef<FJsonObject>& Object, const TCHAR* FieldName, float& OutValue)
{
	double Value = 0.0;
	if (Object->TryGetNumberField(FieldName, Value))
	{
		OutValue = static_cast<float>(Value);
	}
}

void ReadOptionalInteger(const TSharedRef<FJsonObject>& Object, const TCHAR* FieldName, int32& OutValue)
{
	double Value = 0.0;
	if (Object->TryGetNumberField(FieldName, Value))
	{
		OutValue = FMath::RoundToInt(Value);
	}
}

void ReadOptionalBool(const TSharedRef<FJsonObject>& Object, const TCHAR* FieldName, bool& OutValue)
{
	bool Value = false;
	if (Object->TryGetBoolField(FieldName, Value))
	{
		OutValue = Value;
	}
}

bool ReadProjectileEffects(const TSharedRef<FJsonObject>& Object, const TCHAR* FieldName, const FString& Context, TArray<FFRProjectileEffectSpec>& OutEffects, FString& OutError)
{
	OutEffects.Reset();
	const TArray<TSharedPtr<FJsonValue>>* Values = nullptr;
	if (!Object->TryGetArrayField(FieldName, Values))
	{
		return true;
	}

	for (int32 Index = 0; Index < Values->Num(); ++Index)
	{
		const FString EffectContext = FString::Printf(TEXT("%s.%s[%d]"), *Context, FieldName, Index);
		if (!(*Values)[Index].IsValid() || (*Values)[Index]->Type != EJson::Object)
		{
			return Fail(OutError, EffectContext + TEXT(" must be an object"));
		}

		const TSharedRef<FJsonObject> EffectObject = (*Values)[Index]->AsObject().ToSharedRef();
		FString EffectClassPath;
		if (!ReadRequiredString(EffectObject, TEXT("effectClass"), EffectContext, EffectClassPath, OutError))
		{
			return false;
		}

		UClass* EffectClass = FSoftClassPath(EffectClassPath).TryLoadClass<UFRProjectileEffectBase>();
		if (!EffectClass)
		{
			return Fail(OutError, FString::Printf(TEXT("%s could not load projectile effect class '%s'"), *EffectContext, *EffectClassPath));
		}

		FFRProjectileEffectSpec& Effect = OutEffects.AddDefaulted_GetRef();
		Effect.EffectClass = EffectClass;

		const TSharedPtr<FJsonValue> ParametersValue = EffectObject->TryGetField(TEXT("parameters"));
		if (!ParametersValue.IsValid() || ParametersValue->IsNull())
		{
			continue;
		}
		if (ParametersValue->Type != EJson::Object)
		{
			return Fail(OutError, EffectContext + TEXT(".parameters must be an object or null"));
		}

		const UFRProjectileEffectBase* EffectCDO = EffectClass->GetDefaultObject<UFRProjectileEffectBase>();
		const UScriptStruct* ParameterStruct = EffectCDO ? EffectCDO->GetParameterStruct() : nullptr;
		if (!ParameterStruct)
		{
			return Fail(OutError, EffectContext + TEXT(" has parameters but its effect class declares no parameter struct"));
		}

		Effect.Parameters.InitializeAs(ParameterStruct);
		FText ConversionError;
		if (!FJsonObjectConverter::JsonObjectToUStruct(ParametersValue->AsObject().ToSharedRef(), ParameterStruct, Effect.Parameters.GetMutableMemory(), 0, 0, false, &ConversionError))
		{
			return Fail(OutError, FString::Printf(TEXT("%s parameters are invalid: %s"), *EffectContext, *ConversionError.ToString()));
		}
	}
	return true;
}

bool WriteProjectileEffects(const TArray<FFRProjectileEffectSpec>& Effects, const FString& Context, TArray<TSharedPtr<FJsonValue>>& OutValues, FString& OutError)
{
	OutValues.Reset();
	for (int32 Index = 0; Index < Effects.Num(); ++Index)
	{
		const FFRProjectileEffectSpec& Effect = Effects[Index];
		const FString EffectContext = FString::Printf(TEXT("%s.projectileEffects[%d]"), *Context, Index);
		if (!Effect.EffectClass)
		{
			return Fail(OutError, EffectContext + TEXT(" is missing an effect class"));
		}

		TSharedRef<FJsonObject> EffectObject = MakeShared<FJsonObject>();
		EffectObject->SetStringField(TEXT("effectClass"), Effect.EffectClass->GetPathName());
		if (!Effect.Parameters.IsValid())
		{
			EffectObject->SetField(TEXT("parameters"), MakeShared<FJsonValueNull>());
		}
		else
		{
			TSharedRef<FJsonObject> ParametersObject = MakeShared<FJsonObject>();
			if (!FJsonObjectConverter::UStructToJsonObject(Effect.Parameters.GetScriptStruct(), Effect.Parameters.GetMemory(), ParametersObject, 0, 0))
			{
				return Fail(OutError, EffectContext + TEXT(" parameters could not be serialized"));
			}
			EffectObject->SetObjectField(TEXT("parameters"), ParametersObject);
		}
		OutValues.Add(MakeShared<FJsonValueObject>(EffectObject));
	}
	return true;
}

bool ReadShotModifier(const TSharedRef<FJsonObject>& Object, const FString& Context, FFRShotModifierSpec& OutModifier, FString& OutError)
{
	if (!ReadTagContainer(Object, TEXT("effectTags"), Context, OutModifier.EffectTags, OutError)
		|| !ReadOptionalTag(Object, TEXT("modifierTag"), Context, OutModifier.ModifierTag, OutError)
		|| !ReadTagContainer(Object, TEXT("requiredShotTags"), Context, OutModifier.RequiredShotTags, OutError)
		|| !ReadTagContainer(Object, TEXT("blockedShotTags"), Context, OutModifier.BlockedShotTags, OutError)
		|| !ReadProjectileEffects(Object, TEXT("projectileEffects"), Context, OutModifier.ProjectileEffects, OutError))
	{
		return false;
	}

	ReadOptionalBool(Object, TEXT("useAimAngleRange"), OutModifier.bUseAimAngleRange);
	ReadOptionalNumber(Object, TEXT("minAimAngle"), OutModifier.MinAimAngle);
	ReadOptionalNumber(Object, TEXT("maxAimAngle"), OutModifier.MaxAimAngle);
	ReadOptionalBool(Object, TEXT("requireWindAligned"), OutModifier.bRequireWindAligned);
	ReadOptionalNumber(Object, TEXT("minWindMagnitude"), OutModifier.MinWindMagnitude);
	ReadOptionalBool(Object, TEXT("requireWindOpposed"), OutModifier.bRequireWindOpposed);
	ReadOptionalNumber(Object, TEXT("damageBonus"), OutModifier.DamageBonus);
	ReadOptionalNumber(Object, TEXT("damageMultiplier"), OutModifier.DamageMultiplier);
	ReadOptionalNumber(Object, TEXT("blastRadiusBonus"), OutModifier.BlastRadiusBonus);
	ReadOptionalNumber(Object, TEXT("blastRadiusMultiplier"), OutModifier.BlastRadiusMultiplier);
	ReadOptionalNumber(Object, TEXT("launchSpeedMultiplier"), OutModifier.LaunchSpeedMultiplier);
	ReadOptionalNumber(Object, TEXT("gravityMultiplier"), OutModifier.GravityMultiplier);
	ReadOptionalInteger(Object, TEXT("projectileCountBonus"), OutModifier.ProjectileCountBonus);
	return true;
}

bool WriteShotModifier(const FFRShotModifierSpec& Modifier, const FString& Context, TSharedRef<FJsonObject>& OutObject, FString& OutError)
{
	OutObject->SetArrayField(TEXT("effectTags"), WriteTagContainer(Modifier.EffectTags));
	OutObject->SetStringField(TEXT("modifierTag"), Modifier.ModifierTag.IsValid() ? Modifier.ModifierTag.ToString() : FString());
	OutObject->SetBoolField(TEXT("useAimAngleRange"), Modifier.bUseAimAngleRange);
	OutObject->SetNumberField(TEXT("minAimAngle"), Modifier.MinAimAngle);
	OutObject->SetNumberField(TEXT("maxAimAngle"), Modifier.MaxAimAngle);
	OutObject->SetBoolField(TEXT("requireWindAligned"), Modifier.bRequireWindAligned);
	OutObject->SetNumberField(TEXT("minWindMagnitude"), Modifier.MinWindMagnitude);
	OutObject->SetBoolField(TEXT("requireWindOpposed"), Modifier.bRequireWindOpposed);
	OutObject->SetArrayField(TEXT("requiredShotTags"), WriteTagContainer(Modifier.RequiredShotTags));
	OutObject->SetArrayField(TEXT("blockedShotTags"), WriteTagContainer(Modifier.BlockedShotTags));

	TArray<TSharedPtr<FJsonValue>> ProjectileEffects;
	if (!WriteProjectileEffects(Modifier.ProjectileEffects, Context, ProjectileEffects, OutError))
	{
		return false;
	}
	OutObject->SetArrayField(TEXT("projectileEffects"), ProjectileEffects);
	OutObject->SetNumberField(TEXT("damageBonus"), Modifier.DamageBonus);
	OutObject->SetNumberField(TEXT("damageMultiplier"), Modifier.DamageMultiplier);
	OutObject->SetNumberField(TEXT("blastRadiusBonus"), Modifier.BlastRadiusBonus);
	OutObject->SetNumberField(TEXT("blastRadiusMultiplier"), Modifier.BlastRadiusMultiplier);
	OutObject->SetNumberField(TEXT("launchSpeedMultiplier"), Modifier.LaunchSpeedMultiplier);
	OutObject->SetNumberField(TEXT("gravityMultiplier"), Modifier.GravityMultiplier);
	OutObject->SetNumberField(TEXT("projectileCountBonus"), Modifier.ProjectileCountBonus);
	return true;
}

FString GetPerkRarityString(EFRPerkRarity Rarity)
{
	switch (Rarity)
	{
	case EFRPerkRarity::Common: return TEXT("Common");
	case EFRPerkRarity::Rare: return TEXT("Rare");
	case EFRPerkRarity::Epic: return TEXT("Epic");
	case EFRPerkRarity::Legendary: return TEXT("Legendary");
	default: return TEXT("Common");
	}
}

bool ReadPerkRarity(const FString& Value, const FString& Context, EFRPerkRarity& OutRarity, FString& OutError)
{
	if (Value.Equals(TEXT("Common"), ESearchCase::IgnoreCase)) OutRarity = EFRPerkRarity::Common;
	else if (Value.Equals(TEXT("Rare"), ESearchCase::IgnoreCase)) OutRarity = EFRPerkRarity::Rare;
	else if (Value.Equals(TEXT("Epic"), ESearchCase::IgnoreCase)) OutRarity = EFRPerkRarity::Epic;
	else if (Value.Equals(TEXT("Legendary"), ESearchCase::IgnoreCase)) OutRarity = EFRPerkRarity::Legendary;
	else return Fail(OutError, FString::Printf(TEXT("%s has unknown rarity '%s'"), *Context, *Value));
	return true;
}

bool ParseRoot(const FString& Json, const TCHAR* EntriesField, TArray<TSharedPtr<FJsonValue>> const*& OutValues, TSharedPtr<FJsonObject>& OutRoot, FString& OutError)
{
	const TSharedRef<TJsonReader<>> Reader = TJsonReaderFactory<>::Create(Json);
	if (!FJsonSerializer::Deserialize(Reader, OutRoot) || !OutRoot.IsValid())
	{
		return Fail(OutError, FString::Printf(TEXT("invalid JSON: %s"), *Reader->GetErrorMessage()));
	}

	double Version = 0.0;
	if (!OutRoot->TryGetNumberField(TEXT("schemaVersion"), Version) || FMath::RoundToInt(Version) != FFRCombatDataManifest::SchemaVersion)
	{
		return Fail(OutError, FString::Printf(TEXT("unsupported or missing schemaVersion; expected %d"), FFRCombatDataManifest::SchemaVersion));
	}
	if (!OutRoot->TryGetArrayField(EntriesField, OutValues))
	{
		return Fail(OutError, FString::Printf(TEXT("root is missing '%s' array"), EntriesField));
	}
	return true;
}

bool SerializeRoot(const TSharedRef<FJsonObject>& Root, FString& OutJson, FString& OutError)
{
	OutJson.Reset();
	const TSharedRef<TJsonWriter<TCHAR, TPrettyJsonPrintPolicy<TCHAR>>> Writer = TJsonWriterFactory<TCHAR, TPrettyJsonPrintPolicy<TCHAR>>::Create(&OutJson);
	if (!FJsonSerializer::Serialize(Root, Writer) || !Writer->Close())
	{
		return Fail(OutError, TEXT("failed to serialize JSON manifest"));
	}
	return true;
}

bool LoadJsonFile(const FString& FilePath, FString& OutJson, FString& OutError)
{
	if (!FFileHelper::LoadFileToString(OutJson, *FilePath))
	{
		return Fail(OutError, FString::Printf(TEXT("failed to read manifest '%s'"), *FilePath));
	}
	return true;
}

bool SaveJsonFile(const FString& FilePath, const FString& Json, FString& OutError)
{
	if (!IFileManager::Get().MakeDirectory(*FPaths::GetPath(FilePath), true)
		|| !FFileHelper::SaveStringToFile(Json, *FilePath, FFileHelper::EEncodingOptions::ForceUTF8WithoutBOM))
	{
		return Fail(OutError, FString::Printf(TEXT("failed to write manifest '%s'"), *FilePath));
	}
	return true;
}

template <typename EntryType>
bool ValidateUniquePaths(const TArray<EntryType>& Entries, FString& OutError)
{
	TSet<FString> SeenPaths;
	for (const EntryType& Entry : Entries)
	{
		if (SeenPaths.Contains(Entry.AssetPath))
		{
			return Fail(OutError, FString::Printf(TEXT("duplicate assetPath '%s'"), *Entry.AssetPath));
		}
		SeenPaths.Add(Entry.AssetPath);
	}
	return true;
}
}

FString FFRCombatDataManifest::GetWeaponsFilePath()
{
	return FPaths::Combine(FPaths::ProjectContentDir(), TEXT("Data/Weapons.json"));
}

FString FFRCombatDataManifest::GetPerksFilePath()
{
	return FPaths::Combine(FPaths::ProjectContentDir(), TEXT("Data/Perks.json"));
}

bool FFRCombatDataManifest::LoadWeaponsFromFile(const FString& FilePath, TArray<FFRWeaponManifestEntry>& OutEntries, FString& OutError)
{
	FString Json;
	return LoadJsonFile(FilePath, Json, OutError) && ParseWeapons(Json, OutEntries, OutError);
}

bool FFRCombatDataManifest::SaveWeaponsToFile(const FString& FilePath, const TArray<FFRWeaponManifestEntry>& Entries, FString& OutError)
{
	FString Json;
	return WriteWeapons(Entries, Json, OutError) && SaveJsonFile(FilePath, Json, OutError);
}

bool FFRCombatDataManifest::ParseWeapons(const FString& Json, TArray<FFRWeaponManifestEntry>& OutEntries, FString& OutError)
{
	OutEntries.Reset();
	const TArray<TSharedPtr<FJsonValue>>* Values = nullptr;
	TSharedPtr<FJsonObject> Root;
	if (!ParseRoot(Json, TEXT("weapons"), Values, Root, OutError))
	{
		return false;
	}

	for (int32 Index = 0; Index < Values->Num(); ++Index)
	{
		const FString Context = FString::Printf(TEXT("weapons[%d]"), Index);
		if (!(*Values)[Index].IsValid() || (*Values)[Index]->Type != EJson::Object)
		{
			return Fail(OutError, Context + TEXT(" must be an object"));
		}
		const TSharedRef<FJsonObject> Object = (*Values)[Index]->AsObject().ToSharedRef();
		FFRWeaponManifestEntry& Entry = OutEntries.AddDefaulted_GetRef();
		FString DisplayName;
		FString Description;
		if (!ReadRequiredString(Object, TEXT("assetPath"), Context, Entry.AssetPath, OutError)
			|| !ValidateAssetPath(Entry.AssetPath, WeaponAssetRoot, Context, OutError)
			|| !ReadRequiredString(Object, TEXT("displayName"), Context, DisplayName, OutError)
			|| !Object->TryGetStringField(TEXT("description"), Description)
			|| !ReadRequiredTag(Object, TEXT("weaponTag"), Context, Entry.Weapon.WeaponTag, OutError)
			|| !ReadTagContainer(Object, TEXT("shotEffectTags"), Context, Entry.Weapon.ShotEffectTags, OutError)
			|| !ReadProjectileEffects(Object, TEXT("projectileEffects"), Context, Entry.Weapon.ProjectileEffects, OutError))
		{
			if (OutError.IsEmpty())
			{
				OutError = Context + TEXT(" is missing string 'description'");
			}
			return false;
		}

		Entry.Weapon.DisplayName = FText::FromString(DisplayName);
		Entry.Weapon.Description = FText::FromString(Description);
		ReadOptionalNumber(Object, TEXT("hitDamage"), Entry.Weapon.HitDamage);
		ReadOptionalNumber(Object, TEXT("damage"), Entry.Weapon.Damage);
		ReadOptionalNumber(Object, TEXT("blastRadius"), Entry.Weapon.BlastRadius);
		ReadOptionalNumber(Object, TEXT("explosionFullDamageRadius"), Entry.Weapon.ExplosionFullDamageRadius);
		ReadOptionalNumber(Object, TEXT("terrainDamage"), Entry.Weapon.TerrainDamage);
		ReadOptionalNumber(Object, TEXT("projectileSpeed"), Entry.Weapon.ProjectileSpeed);
		ReadOptionalNumber(Object, TEXT("gravity"), Entry.Weapon.Gravity);
		ReadOptionalInteger(Object, TEXT("projectilesPerShot"), Entry.Weapon.ProjectilesPerShot);
		ReadOptionalInteger(Object, TEXT("salvoCount"), Entry.Weapon.SalvoCount);
		ReadOptionalNumber(Object, TEXT("salvoInterval"), Entry.Weapon.SalvoInterval);

		FString ProjectileClassPath;
		if (Object->TryGetStringField(TEXT("projectileClass"), ProjectileClassPath) && !ProjectileClassPath.IsEmpty())
		{
			UClass* ProjectileClass = FSoftClassPath(ProjectileClassPath).TryLoadClass<AFRProjectile>();
			if (!ProjectileClass)
			{
				return Fail(OutError, FString::Printf(TEXT("%s could not load projectileClass '%s'"), *Context, *ProjectileClassPath));
			}
			Entry.Weapon.ProjectileClass = ProjectileClass;
		}
	}
	return ValidateUniquePaths(OutEntries, OutError);
}

bool FFRCombatDataManifest::WriteWeapons(const TArray<FFRWeaponManifestEntry>& Entries, FString& OutJson, FString& OutError)
{
	if (!ValidateUniquePaths(Entries, OutError))
	{
		return false;
	}

	TArray<const FFRWeaponManifestEntry*> SortedEntries;
	for (const FFRWeaponManifestEntry& Entry : Entries) SortedEntries.Add(&Entry);
	SortedEntries.Sort([](const FFRWeaponManifestEntry& Left, const FFRWeaponManifestEntry& Right) { return Left.AssetPath < Right.AssetPath; });

	TArray<TSharedPtr<FJsonValue>> Values;
	for (const FFRWeaponManifestEntry* Entry : SortedEntries)
	{
		const FString Context = Entry->AssetPath;
		if (!ValidateAssetPath(Entry->AssetPath, WeaponAssetRoot, Context, OutError))
		{
			return false;
		}
		if (Entry->Weapon.DisplayName.IsEmpty() || !Entry->Weapon.WeaponTag.IsValid())
		{
			return Fail(OutError, Context + TEXT(" requires a displayName and weaponTag"));
		}
		TSharedRef<FJsonObject> Object = MakeShared<FJsonObject>();
		Object->SetStringField(TEXT("assetPath"), Entry->AssetPath);
		Object->SetStringField(TEXT("displayName"), Entry->Weapon.DisplayName.ToString());
		Object->SetStringField(TEXT("description"), Entry->Weapon.Description.ToString());
		Object->SetStringField(TEXT("weaponTag"), Entry->Weapon.WeaponTag.ToString());
		Object->SetArrayField(TEXT("shotEffectTags"), WriteTagContainer(Entry->Weapon.ShotEffectTags));

		TArray<TSharedPtr<FJsonValue>> ProjectileEffects;
		if (!WriteProjectileEffects(Entry->Weapon.ProjectileEffects, Context, ProjectileEffects, OutError))
		{
			return false;
		}
		Object->SetArrayField(TEXT("projectileEffects"), ProjectileEffects);
		Object->SetNumberField(TEXT("hitDamage"), Entry->Weapon.HitDamage);
		Object->SetNumberField(TEXT("damage"), Entry->Weapon.Damage);
		Object->SetNumberField(TEXT("blastRadius"), Entry->Weapon.BlastRadius);
		Object->SetNumberField(TEXT("explosionFullDamageRadius"), Entry->Weapon.ExplosionFullDamageRadius);
		Object->SetNumberField(TEXT("terrainDamage"), Entry->Weapon.TerrainDamage);
		Object->SetNumberField(TEXT("projectileSpeed"), Entry->Weapon.ProjectileSpeed);
		Object->SetNumberField(TEXT("gravity"), Entry->Weapon.Gravity);
		Object->SetNumberField(TEXT("projectilesPerShot"), Entry->Weapon.ProjectilesPerShot);
		Object->SetNumberField(TEXT("salvoCount"), Entry->Weapon.SalvoCount);
		Object->SetNumberField(TEXT("salvoInterval"), Entry->Weapon.SalvoInterval);
		Object->SetStringField(TEXT("projectileClass"), Entry->Weapon.ProjectileClass ? Entry->Weapon.ProjectileClass->GetPathName() : FString());
		Values.Add(MakeShared<FJsonValueObject>(Object));
	}

	TSharedRef<FJsonObject> Root = MakeShared<FJsonObject>();
	Root->SetNumberField(TEXT("schemaVersion"), SchemaVersion);
	Root->SetArrayField(TEXT("weapons"), Values);
	return SerializeRoot(Root, OutJson, OutError);
}

bool FFRCombatDataManifest::LoadPerksFromFile(const FString& FilePath, TArray<FFRPerkManifestEntry>& OutEntries, FString& OutError)
{
	FString Json;
	return LoadJsonFile(FilePath, Json, OutError) && ParsePerks(Json, OutEntries, OutError);
}

bool FFRCombatDataManifest::SavePerksToFile(const FString& FilePath, const TArray<FFRPerkManifestEntry>& Entries, FString& OutError)
{
	FString Json;
	return WritePerks(Entries, Json, OutError) && SaveJsonFile(FilePath, Json, OutError);
}

bool FFRCombatDataManifest::ParsePerks(const FString& Json, TArray<FFRPerkManifestEntry>& OutEntries, FString& OutError)
{
	OutEntries.Reset();
	const TArray<TSharedPtr<FJsonValue>>* Values = nullptr;
	TSharedPtr<FJsonObject> Root;
	if (!ParseRoot(Json, TEXT("perks"), Values, Root, OutError))
	{
		return false;
	}

	for (int32 Index = 0; Index < Values->Num(); ++Index)
	{
		const FString Context = FString::Printf(TEXT("perks[%d]"), Index);
		if (!(*Values)[Index].IsValid() || (*Values)[Index]->Type != EJson::Object)
		{
			return Fail(OutError, Context + TEXT(" must be an object"));
		}
		const TSharedRef<FJsonObject> Object = (*Values)[Index]->AsObject().ToSharedRef();
		FFRPerkManifestEntry& Entry = OutEntries.AddDefaulted_GetRef();
		FString DisplayName;
		FString Description;
		FString Rarity;
		if (!ReadRequiredString(Object, TEXT("assetPath"), Context, Entry.AssetPath, OutError)
			|| !ValidateAssetPath(Entry.AssetPath, PerkAssetRoot, Context, OutError)
			|| !ReadRequiredString(Object, TEXT("displayName"), Context, DisplayName, OutError)
			|| !Object->TryGetStringField(TEXT("description"), Description)
			|| !ReadRequiredTag(Object, TEXT("perkTag"), Context, Entry.PerkTag, OutError)
			|| !ReadTagContainer(Object, TEXT("categoryTags"), Context, Entry.PerkCategoryTags, OutError)
			|| !ReadRequiredString(Object, TEXT("rarity"), Context, Rarity, OutError)
			|| !ReadPerkRarity(Rarity, Context, Entry.Rarity, OutError))
		{
			if (OutError.IsEmpty())
			{
				OutError = Context + TEXT(" is missing string 'description'");
			}
			return false;
		}

		Entry.DisplayName = FText::FromString(DisplayName);
		Entry.Description = FText::FromString(Description);
		FString AbilitySetPath;
		if (Object->TryGetStringField(TEXT("grantedAbilitySet"), AbilitySetPath) && !AbilitySetPath.IsEmpty())
		{
			Entry.GrantedAbilitySetPath = FSoftObjectPath(AbilitySetPath);
		}

		const TArray<TSharedPtr<FJsonValue>>* ModifierValues = nullptr;
		if (Object->TryGetArrayField(TEXT("shotModifiers"), ModifierValues))
		{
			for (int32 ModifierIndex = 0; ModifierIndex < ModifierValues->Num(); ++ModifierIndex)
			{
				const FString ModifierContext = FString::Printf(TEXT("%s.shotModifiers[%d]"), *Context, ModifierIndex);
				if (!(*ModifierValues)[ModifierIndex].IsValid() || (*ModifierValues)[ModifierIndex]->Type != EJson::Object)
				{
					return Fail(OutError, ModifierContext + TEXT(" must be an object"));
				}
				FFRShotModifierSpec& Modifier = Entry.ShotModifiers.AddDefaulted_GetRef();
				if (!ReadShotModifier((*ModifierValues)[ModifierIndex]->AsObject().ToSharedRef(), ModifierContext, Modifier, OutError))
				{
					return false;
				}
			}
		}

		ReadOptionalNumber(Object, TEXT("damageBonus"), Entry.DamageBonus);
		ReadOptionalNumber(Object, TEXT("maxHealthBonus"), Entry.MaxHealthBonus);
		ReadOptionalNumber(Object, TEXT("maxMoveBudgetBonus"), Entry.MaxMoveBudgetBonus);
		ReadOptionalInteger(Object, TEXT("projectileBonus"), Entry.ProjectileBonus);
		ReadOptionalNumber(Object, TEXT("shotPowerMultiplierBonus"), Entry.ShotPowerMultiplierBonus);
	}
	return ValidateUniquePaths(OutEntries, OutError);
}

bool FFRCombatDataManifest::WritePerks(const TArray<FFRPerkManifestEntry>& Entries, FString& OutJson, FString& OutError)
{
	if (!ValidateUniquePaths(Entries, OutError))
	{
		return false;
	}

	TArray<const FFRPerkManifestEntry*> SortedEntries;
	for (const FFRPerkManifestEntry& Entry : Entries) SortedEntries.Add(&Entry);
	SortedEntries.Sort([](const FFRPerkManifestEntry& Left, const FFRPerkManifestEntry& Right) { return Left.AssetPath < Right.AssetPath; });

	TArray<TSharedPtr<FJsonValue>> Values;
	for (const FFRPerkManifestEntry* Entry : SortedEntries)
	{
		const FString Context = Entry->AssetPath;
		if (!ValidateAssetPath(Entry->AssetPath, PerkAssetRoot, Context, OutError))
		{
			return false;
		}
		if (Entry->DisplayName.IsEmpty() || !Entry->PerkTag.IsValid())
		{
			return Fail(OutError, Context + TEXT(" requires a displayName and perkTag"));
		}
		TSharedRef<FJsonObject> Object = MakeShared<FJsonObject>();
		Object->SetStringField(TEXT("assetPath"), Entry->AssetPath);
		Object->SetStringField(TEXT("displayName"), Entry->DisplayName.ToString());
		Object->SetStringField(TEXT("description"), Entry->Description.ToString());
		Object->SetStringField(TEXT("perkTag"), Entry->PerkTag.ToString());
		Object->SetArrayField(TEXT("categoryTags"), WriteTagContainer(Entry->PerkCategoryTags));
		Object->SetStringField(TEXT("rarity"), GetPerkRarityString(Entry->Rarity));
		Object->SetStringField(TEXT("grantedAbilitySet"), Entry->GrantedAbilitySetPath.IsNull() ? FString() : Entry->GrantedAbilitySetPath.ToString());

		TArray<TSharedPtr<FJsonValue>> ModifierValues;
		for (int32 ModifierIndex = 0; ModifierIndex < Entry->ShotModifiers.Num(); ++ModifierIndex)
		{
			TSharedRef<FJsonObject> ModifierObject = MakeShared<FJsonObject>();
			if (!WriteShotModifier(Entry->ShotModifiers[ModifierIndex], FString::Printf(TEXT("%s.shotModifiers[%d]"), *Context, ModifierIndex), ModifierObject, OutError))
			{
				return false;
			}
			ModifierValues.Add(MakeShared<FJsonValueObject>(ModifierObject));
		}
		Object->SetArrayField(TEXT("shotModifiers"), ModifierValues);
		Object->SetNumberField(TEXT("damageBonus"), Entry->DamageBonus);
		Object->SetNumberField(TEXT("maxHealthBonus"), Entry->MaxHealthBonus);
		Object->SetNumberField(TEXT("maxMoveBudgetBonus"), Entry->MaxMoveBudgetBonus);
		Object->SetNumberField(TEXT("projectileBonus"), Entry->ProjectileBonus);
		Object->SetNumberField(TEXT("shotPowerMultiplierBonus"), Entry->ShotPowerMultiplierBonus);
		Values.Add(MakeShared<FJsonValueObject>(Object));
	}

	TSharedRef<FJsonObject> Root = MakeShared<FJsonObject>();
	Root->SetNumberField(TEXT("schemaVersion"), SchemaVersion);
	Root->SetArrayField(TEXT("perks"), Values);
	return SerializeRoot(Root, OutJson, OutError);
}

FFRWeaponManifestEntry FFRCombatDataManifest::MakeWeaponEntry(const FString& AssetPath, const UFRWeaponDefinition& WeaponDefinition)
{
	FFRWeaponManifestEntry Entry;
	Entry.AssetPath = AssetPath;
	Entry.Weapon = WeaponDefinition.Weapon;
	return Entry;
}

FFRPerkManifestEntry FFRCombatDataManifest::MakePerkEntry(const FString& AssetPath, const UFRPerkDefinition& PerkDefinition)
{
	FFRPerkManifestEntry Entry;
	Entry.AssetPath = AssetPath;
	Entry.DisplayName = PerkDefinition.DisplayName;
	Entry.Description = PerkDefinition.Description;
	Entry.PerkTag = PerkDefinition.PerkTag;
	Entry.PerkCategoryTags = PerkDefinition.PerkCategoryTags;
	Entry.Rarity = PerkDefinition.Rarity;
	if (PerkDefinition.GrantedAbilitySet)
	{
		Entry.GrantedAbilitySetPath = FSoftObjectPath(PerkDefinition.GrantedAbilitySet.Get());
	}
	Entry.ShotModifiers = PerkDefinition.ShotModifiers;
	Entry.DamageBonus = PerkDefinition.DamageBonus;
	Entry.MaxHealthBonus = PerkDefinition.MaxHealthBonus;
	Entry.MaxMoveBudgetBonus = PerkDefinition.MaxMoveBudgetBonus;
	Entry.ProjectileBonus = PerkDefinition.ProjectileBonus;
	Entry.ShotPowerMultiplierBonus = PerkDefinition.ShotPowerMultiplierBonus;
	return Entry;
}

void FFRCombatDataManifest::ApplyWeaponEntry(const FFRWeaponManifestEntry& Entry, UFRWeaponDefinition& WeaponDefinition)
{
	WeaponDefinition.Weapon = Entry.Weapon;
}

bool FFRCombatDataManifest::ApplyPerkEntry(const FFRPerkManifestEntry& Entry, UFRPerkDefinition& PerkDefinition, FString& OutError)
{
	UFRAbilitySet* GrantedAbilitySet = nullptr;
	if (!Entry.GrantedAbilitySetPath.IsNull())
	{
		GrantedAbilitySet = Cast<UFRAbilitySet>(Entry.GrantedAbilitySetPath.TryLoad());
		if (!GrantedAbilitySet)
		{
			return Fail(OutError, FString::Printf(TEXT("%s could not load grantedAbilitySet '%s'"), *Entry.AssetPath, *Entry.GrantedAbilitySetPath.ToString()));
		}
	}

	PerkDefinition.DisplayName = Entry.DisplayName;
	PerkDefinition.Description = Entry.Description;
	PerkDefinition.PerkTag = Entry.PerkTag;
	PerkDefinition.PerkCategoryTags = Entry.PerkCategoryTags;
	PerkDefinition.Rarity = Entry.Rarity;
	PerkDefinition.GrantedAbilitySet = GrantedAbilitySet;
	PerkDefinition.ShotModifiers = Entry.ShotModifiers;
	PerkDefinition.DamageBonus = Entry.DamageBonus;
	PerkDefinition.MaxHealthBonus = Entry.MaxHealthBonus;
	PerkDefinition.MaxMoveBudgetBonus = Entry.MaxMoveBudgetBonus;
	PerkDefinition.ProjectileBonus = Entry.ProjectileBonus;
	PerkDefinition.ShotPowerMultiplierBonus = Entry.ShotPowerMultiplierBonus;
	return true;
}
