export type WellStageId = "nine-zero" | "six-three";

type WellLayout = "9-0" | "6-3";

export interface WellStage {
	readonly id: WellStageId;
	readonly title: string;
	readonly goal: string;
	readonly well: number;
	readonly layout: WellLayout;
	readonly lines: number;
}

export const NINE_ZERO_WELL = 9;

export const SIX_THREE_WELL = 6;

const STAGE_LINES = 40;

const WELL_STAGES: ReadonlyArray<WellStage> = [
	{
		id: "nine-zero",
		title: "9-0",
		goal: "Keep the well in the right column and clear 40 lines by quads. A mistake restarts the run.",
		well: NINE_ZERO_WELL,
		layout: "9-0",
		lines: STAGE_LINES,
	},
	{
		id: "six-three",
		title: "6-3",
		goal: "Clear 40 lines by quads. A mistake restarts the run.",
		well: SIX_THREE_WELL,
		layout: "6-3",
		lines: STAGE_LINES,
	},
];

export const wellStage = (id: WellStageId): WellStage => {
	const stage = WELL_STAGES.find((candidate) => candidate.id === id);

	if (!stage) throw new Error(`No Column wells stage ${id}`);

	return stage;
};

export const NINE_ZERO_STAGES: ReadonlyArray<WellStage> = [wellStage("nine-zero")];

export const SIX_THREE_STAGES: ReadonlyArray<WellStage> = [wellStage("six-three")];
