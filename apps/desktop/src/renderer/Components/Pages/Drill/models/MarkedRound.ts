import type { BoardMark } from "../../../../models/Board";
import type { ReactNode } from "react";

export interface MarkedRound {
	readonly marks: ReadonlyArray<BoardMark>;
	readonly narration: ReadonlyArray<ReactNode>;
}
