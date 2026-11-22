import type { WellsState } from "./wellsDrill";

export const describeWells = ({ stage, round, opening, lines, mistakes }: WellsState): string =>
	JSON.stringify({ stage: stage.id, round, seed: opening.seed, lines, mistakes });
