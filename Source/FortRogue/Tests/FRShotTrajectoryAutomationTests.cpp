// Copyright Epic Games, Inc. All Rights Reserved.

#if WITH_DEV_AUTOMATION_TESTS

#include "Misc/AutomationTest.h"

#include "Combat/FRShotAimSolver.h"

IMPLEMENT_SIMPLE_AUTOMATION_TEST(
	FFRShotTrajectorySamplingTest,
	"FortRogue.Combat.ShotTrajectory.SamplingMatchesRuntimeStep",
	EAutomationTestFlags::EditorContext | EAutomationTestFlags::EngineFilter)

bool FFRShotTrajectorySamplingTest::RunTest(const FString& Parameters)
{
	FFRBallisticTrajectoryParams TrajectoryParams;
	TrajectoryParams.StartLocation = FVector::ZeroVector;
	TrajectoryParams.InitialVelocity = FVector(100.0f, 0.0f, 100.0f);
	TrajectoryParams.Acceleration = FVector(10.0f, 0.0f, -100.0f);
	TrajectoryParams.SimulationSteps = 3;
	TrajectoryParams.SimulationDeltaSeconds = 0.5f;

	TArray<FVector> SampleLocations;
	FRShotAimSolver::SampleBallisticTrajectory(TrajectoryParams, SampleLocations);
	TestEqual(TEXT("Sampler includes the starting point and every simulated step"), SampleLocations.Num(), 4);
	if (SampleLocations.Num() != 4)
	{
		return false;
	}

	TestEqual(TEXT("Trajectory sample starts at the requested location"), SampleLocations[0], FVector::ZeroVector);
	TestEqual(TEXT("First trajectory sample uses velocity-first integration"), SampleLocations[1], FVector(52.5f, 0.0f, 25.0f));
	TestEqual(TEXT("Second trajectory sample preserves the shared integration order"), SampleLocations[2], FVector(107.5f, 0.0f, 25.0f));
	TestEqual(TEXT("Third trajectory sample preserves the shared integration order"), SampleLocations[3], FVector(165.0f, 0.0f, 0.0f));

	FVector RuntimeLocation = TrajectoryParams.StartLocation;
	FVector RuntimeVelocity = TrajectoryParams.InitialVelocity;
	for (int32 StepIndex = 1; StepIndex < SampleLocations.Num(); ++StepIndex)
	{
		FRShotAimSolver::StepBallisticTrajectory(RuntimeLocation, RuntimeVelocity, TrajectoryParams.Acceleration, TrajectoryParams.SimulationDeltaSeconds);
		TestEqual(FString::Printf(TEXT("Runtime step %d matches the sampled trajectory"), StepIndex), RuntimeLocation, SampleLocations[StepIndex]);
	}

	return true;
}

#endif
