// Copyright Epic Games, Inc. All Rights Reserved.

#include "UI/FRShotModifierActivationEntryWidget.h"

#include "Components/Border.h"
#include "Components/TextBlock.h"
#include "Perks/FRPerkDefinition.h"

void UFRShotModifierActivationEntryWidget::SetEvaluation(
	const UFRPerkDefinition* PerkDefinition,
	bool bActivated,
	const FText& FailureReason)
{
	const FLinearColor TextColor = bActivated ? ActiveTextColor : InactiveTextColor;
	const FText Result = bActivated
		? NSLOCTEXT("FortRogue", "ShotModifierActivated", "ACTIVATED")
		: FText::Format(
			NSLOCTEXT("FortRogue", "ShotModifierInactiveFormat", "INACTIVE - {0}"),
			FailureReason.IsEmpty()
				? NSLOCTEXT("FortRogue", "ShotModifierConditionNotMet", "condition not met")
				: FailureReason);

	if (ResultBorder)
	{
		ResultBorder->SetBrushColor(bActivated ? ActiveBorderColor : InactiveBorderColor);
		ResultBorder->SetToolTipText(Result);
	}
	if (PerkNameText)
	{
		PerkNameText->SetText(PerkDefinition ? PerkDefinition->DisplayName : FText::GetEmpty());
		PerkNameText->SetColorAndOpacity(TextColor);
	}
	if (ResultText)
	{
		ResultText->SetText(Result);
		ResultText->SetColorAndOpacity(TextColor);
	}
}
