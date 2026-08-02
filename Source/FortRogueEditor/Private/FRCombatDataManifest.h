// Copyright Epic Games, Inc. All Rights Reserved.

#pragma once

#include "CoreMinimal.h"
#include "Perks/FRPerkDefinition.h"
#include "Weapons/FRWeaponDefinition.h"

class UFRAbilitySet;

struct FFRWeaponManifestEntry
{
	FString AssetPath;
	FFRWeaponSpec Weapon;
};

struct FFRPerkManifestEntry
{
	FString AssetPath;
	FText DisplayName;
	FText Description;
	FGameplayTag PerkTag;
	FGameplayTagContainer PerkCategoryTags;
	EFRPerkRarity Rarity = EFRPerkRarity::Common;
	FSoftObjectPath GrantedAbilitySetPath;
	TArray<FFRShotModifierSpec> ShotModifiers;
	float DamageBonus = 0.0f;
	float MaxHealthBonus = 0.0f;
	float MaxMoveBudgetBonus = 0.0f;
	int32 ProjectileBonus = 0;
	float ShotPowerMultiplierBonus = 0.0f;
};

class FFRCombatDataManifest
{
public:
	static constexpr int32 SchemaVersion = 1;

	static FString GetWeaponsFilePath();
	static FString GetPerksFilePath();

	static bool LoadWeaponsFromFile(const FString& FilePath, TArray<FFRWeaponManifestEntry>& OutEntries, FString& OutError);
	static bool SaveWeaponsToFile(const FString& FilePath, const TArray<FFRWeaponManifestEntry>& Entries, FString& OutError);
	static bool ParseWeapons(const FString& Json, TArray<FFRWeaponManifestEntry>& OutEntries, FString& OutError);
	static bool WriteWeapons(const TArray<FFRWeaponManifestEntry>& Entries, FString& OutJson, FString& OutError);

	static bool LoadPerksFromFile(const FString& FilePath, TArray<FFRPerkManifestEntry>& OutEntries, FString& OutError);
	static bool SavePerksToFile(const FString& FilePath, const TArray<FFRPerkManifestEntry>& Entries, FString& OutError);
	static bool ParsePerks(const FString& Json, TArray<FFRPerkManifestEntry>& OutEntries, FString& OutError);
	static bool WritePerks(const TArray<FFRPerkManifestEntry>& Entries, FString& OutJson, FString& OutError);

	static FFRWeaponManifestEntry MakeWeaponEntry(const FString& AssetPath, const UFRWeaponDefinition& WeaponDefinition);
	static FFRPerkManifestEntry MakePerkEntry(const FString& AssetPath, const UFRPerkDefinition& PerkDefinition);
	static void ApplyWeaponEntry(const FFRWeaponManifestEntry& Entry, UFRWeaponDefinition& WeaponDefinition);
	static bool ApplyPerkEntry(const FFRPerkManifestEntry& Entry, UFRPerkDefinition& PerkDefinition, FString& OutError);
};
