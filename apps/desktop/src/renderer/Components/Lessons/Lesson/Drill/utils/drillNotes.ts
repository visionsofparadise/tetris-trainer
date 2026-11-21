import { placementCells, type TetrioConfig } from "@tetris-trainer/game";
import { stepLabel } from "../../../../../utils/keyLabel";
import { mistakeCard, misplaced } from "../../utils/mistakeCard";
import type { BoardNote, KeyRow } from "../../../../../models/BoardNote";
import type { DrillMistake, KeyComparison } from "../models/Drill";

const keyRows = ({ yours, minimal }: KeyComparison, config: TetrioConfig): ReadonlyArray<KeyRow> => [
	{ label: "Yours", tone: "pink", keys: yours.map((step) => stepLabel(step, config)) },
	{ label: "Minimal", tone: "lime", keys: minimal.map((step) => stepLabel(step, config)) },
];

export const drillNotes = (
	{ title, detail, keys, placed, best }: DrillMistake,
	config: TetrioConfig,
): ReadonlyArray<BoardNote> => {
	const target = best === null ? null : placementCells(best);

	return mistakeCard(title, detail, misplaced(placed, target), target).map((note) =>
		keys ? { ...note, keys: keyRows(keys, config) } : note,
	);
};
