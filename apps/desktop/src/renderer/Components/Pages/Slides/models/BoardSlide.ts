import type { BoardOverlay } from "../../../../models/Board";
import type { NoteAim } from "../Note";
import type { GameEvent, Piece, Placement } from "@tetris-trainer/game";
import type { ReactNode } from "react";

interface SlideNote {
	readonly text: ReactNode;
	readonly aims: ReadonlyArray<NoteAim>;
}

export interface BoardSlide {
	readonly title: ReactNode;
	readonly notes: ReadonlyArray<SlideNote>;
	readonly board: ReadonlyArray<GameEvent>;
	readonly marks: ReadonlyArray<Placement>;
	readonly queue?: ReadonlyArray<Piece>;
	readonly overlays?: ReadonlyArray<BoardOverlay>;
}
