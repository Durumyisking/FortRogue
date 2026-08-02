// Copyright Epic Games, Inc. All Rights Reserved.

using UnrealBuildTool;

public class FortRogueEditor : ModuleRules
{
	public FortRogueEditor(ReadOnlyTargetRules Target) : base(Target)
	{
		PCHUsage = PCHUsageMode.UseExplicitOrSharedPCHs;

		PrivateDependencyModuleNames.AddRange(new string[] {
			"Core",
			"CoreUObject",
			"Engine",
			"FortRogue",
			"GameplayTags",
			"InputCore",
			"Json",
			"JsonUtilities",
			"Slate",
			"SlateCore",
			"ToolMenus",
			"UnrealEd",
			"UMG",
			"UMGEditor",
			"PropertyEditor",
			"AssetTools",
			"AssetRegistry",
			"Paper2D",
			"Paper2DEditor",
			"CommonUI",
			"Kismet"
		});
	}
}
