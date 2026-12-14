import { goalName } from "./goal";
import type { TargetState } from "./targetDrill";

export const targetProgress = ({
	stage,
	round,
	streak,
}: TargetState): { readonly label: string; readonly value: string } => ({
	label: goalName(round.goal, round.mino),
	value: `${Math.min(streak, stage.streak)} / ${stage.streak} in a row`,
});
