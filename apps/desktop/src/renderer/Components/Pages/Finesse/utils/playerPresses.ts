import {
	pressesToSteps,
	QUARTER_TURN_KEYS,
	type GameKey,
	type Handling,
	type KeyPress,
	type MoveStep,
} from "@tetris-trainer/game";

const stepKey = (step: MoveStep): GameKey => ("das" in step ? step.das : step.tap);

export const playerPresses = (
	presses: ReadonlyArray<KeyPress>,
	{ handling, allow180 }: { readonly handling: Handling; readonly allow180: boolean },
): number =>
	pressesToSteps(presses, handling)
		.map(stepKey)
		.reduce<{ readonly count: number; readonly unpaired: GameKey | null }>(
			({ count, unpaired }, key) =>
				allow180 && key === unpaired
					? { count, unpaired: null }
					: { count: count + 1, unpaired: QUARTER_TURN_KEYS.includes(key) ? key : null },
			{ count: 0, unpaired: null },
		).count;
