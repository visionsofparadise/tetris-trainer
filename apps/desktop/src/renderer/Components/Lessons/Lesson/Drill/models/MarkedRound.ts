import type { BoardMark } from "../../../../Play/Board";

export interface MarkedRound {
	readonly marks: ReadonlyArray<BoardMark>;
	readonly narration: ReadonlyArray<string>;
}
