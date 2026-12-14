import { placementCells, type Placement } from "@tetris-trainer/game";
import { elementsOfType } from "../../utils/elements";
import { Note } from "../Note";
import type { BoardMark, BoardNote } from "../../../../models/Board";
import type { ReactNode } from "react";

export const slideNotes = (children: ReactNode): ReadonlyArray<BoardNote> =>
	elementsOfType(children, Note).map(({ props: { aims = [], children: text } }) => ({
		text,
		tone: "lime",
		targets: aims.map((aim) => ({
			at: typeof aim === "string" ? aim : "mino" in aim ? placementCells(aim) : aim,
			tone: "lime",
		})),
	}));

export const slideMarks = (marks: ReadonlyArray<Placement>): ReadonlyArray<BoardMark> =>
	marks.map((placement) => ({ cells: placementCells(placement), tone: "target" }));
