export type FinesseStageId = "cells" | "keys" | "mixed" | "gravity" | "reset";

interface FinesseStage {
	readonly id: FinesseStageId;
	readonly title: string;
	readonly goal: string;
	readonly onMistake: "pause" | "restart";
}

export const FINESSE_STAGES: ReadonlyArray<FinesseStage> = [
	{
		id: "cells",
		title: "Spots",
		goal: "Land each piece on its target. 20 in a row unlocks the next piece.",
		onMistake: "pause",
	},
	{
		id: "keys",
		title: "Keys",
		goal: "Land each piece with the fewest presses. 48 of the last 50 unlocks the next piece.",
		onMistake: "pause",
	},
	{
		id: "mixed",
		title: "Mixed",
		goal: "Every piece and every spot, with the fewest presses. 95 of the last 100 passes.",
		onMistake: "pause",
	},
	{
		id: "gravity",
		title: "Gravity",
		goal: "Mixed spots with the piece falling. 95 of the last 100 passes.",
		onMistake: "pause",
	},
	{
		id: "reset",
		title: "Reset",
		goal: "Any fault restarts the run. 40 in a row passes.",
		onMistake: "restart",
	},
];

export const finesseStage = (id: FinesseStageId): FinesseStage => {
	const stage = FINESSE_STAGES.find((candidate) => candidate.id === id);

	if (!stage) throw new Error(`No Finesse stage ${id}`);

	return stage;
};
