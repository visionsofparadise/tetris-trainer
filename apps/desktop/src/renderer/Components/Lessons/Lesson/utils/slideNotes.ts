import { placementCells } from "@tetris-trainer/game";
import type { BoardMark } from "../../../Board/PlayArea";
import type { BoardNote } from "../BoardNotes";
import type { BoardSlide } from "../Slide";

export const slideNotes = ({ notes }: BoardSlide): ReadonlyArray<BoardNote> =>
	notes.map(({ text, aims }) => ({
		text,
		tone: "lime",
		targets: aims.map((aim) => ({
			at: typeof aim === "string" ? aim : "mino" in aim ? placementCells(aim) : aim,
			tone: "lime",
		})),
	}));

export const slideMarks = ({ marks }: BoardSlide): ReadonlyArray<BoardMark> =>
	marks.map((placement) => ({ cells: placementCells(placement), tone: "target" }));
