// Copyright Epic Games, Inc. All Rights Reserved.

#pragma once

#include "Blueprint/UserWidget.h"
#include "CoreMinimal.h"
#include "FRShotModifierActivationEntryWidget.generated.h"

class UBorder;
class UFRPerkDefinition;
class UTextBlock;

/** 발사 시 퍽 modifier의 활성 여부와 실패 이유를 표시하는 재사용 엔트리입니다. */
UCLASS()
class FORTROGUE_API UFRShotModifierActivationEntryWidget : public UUserWidget
{
	GENERATED_BODY()

public:
	void SetEvaluation(const UFRPerkDefinition* PerkDefinition, bool bActivated, const FText& FailureReason);

protected:
	UPROPERTY(meta = (BindWidget))
	TObjectPtr<UBorder> ResultBorder;

	UPROPERTY(meta = (BindWidget))
	TObjectPtr<UTextBlock> PerkNameText;

	UPROPERTY(meta = (BindWidget))
	TObjectPtr<UTextBlock> ResultText;

	UPROPERTY(EditDefaultsOnly, Category = "FortRogue|HUD|Shot Modifier")
	FLinearColor ActiveBorderColor = FLinearColor(0.95f, 0.68f, 0.18f, 1.0f);

	UPROPERTY(EditDefaultsOnly, Category = "FortRogue|HUD|Shot Modifier")
	FLinearColor ActiveTextColor = FLinearColor(1.0f, 0.92f, 0.68f, 1.0f);

	UPROPERTY(EditDefaultsOnly, Category = "FortRogue|HUD|Shot Modifier")
	FLinearColor InactiveBorderColor = FLinearColor(0.32f, 0.34f, 0.40f, 0.92f);

	UPROPERTY(EditDefaultsOnly, Category = "FortRogue|HUD|Shot Modifier")
	FLinearColor InactiveTextColor = FLinearColor(0.58f, 0.60f, 0.66f, 1.0f);
};
