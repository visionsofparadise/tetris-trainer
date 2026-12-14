import { placementCells, type Block, type Placement } from "@tetris-trainer/game";
import { cellsKey } from "../../../utils/cells";
import type { BoardMark, BoardNote, NoteTarget } from "../../../models/Board";
import type { ReactNode } from "react";

type NoteAt = NoteTarget["at"];

interface MarkedMistake {
	readonly placed: ReadonlyArray<Block> | null;
	readonly best: Placement | null;
}

export const mistakeCard = (
	title: ReactNode,
	detail: ReactNode,
	placed: NoteAt | null,
	best: NoteAt | null,
): ReadonlyArray<BoardNote> => [
	{
		title,
		text: detail,
		tone: "pink",
		targets: [
			...(placed === null ? [] : [{ at: placed, tone: "pink" as const }]),
			...(best === null ? [] : [{ at: best, tone: "lime" as const }]),
		],
	},
];

export const misplaced = (
	placed: ReadonlyArray<Block> | null,
	target: ReadonlyArray<Block> | null,
): ReadonlyArray<Block> | null =>
	placed !== null && target !== null && cellsKey(placed) === cellsKey(target) ? null : placed;

export const mistakeCardMarks = ({ placed, best }: MarkedMistake): ReadonlyArray<BoardMark> => {
	const target = best === null ? null : placementCells(best);
	const wrong = misplaced(placed, target);

	return [
		...(wrong === null ? [] : [{ cells: wrong, tone: "mistake" as const }]),
		...(target === null ? [] : [{ cells: target, tone: "target" as const }]),
	];
};
