import type { NoteAnchor } from "../../../../models/BoardNote";
import type { BoardOverlay } from "../../../../models/BoardOverlay";
import type { Block, BoardItem, Piece, Placement } from "@tetris-trainer/game";

type NoteAim = Placement | NoteAnchor | ReadonlyArray<Block>;

interface SlideNote {
	readonly text: string;
	readonly aims: ReadonlyArray<NoteAim>;
}

export interface BoardSlide {
	readonly title: string;
	readonly notes: ReadonlyArray<SlideNote>;
	readonly board: ReadonlyArray<BoardItem>;
	readonly marks: ReadonlyArray<Placement>;
	readonly queue?: ReadonlyArray<Piece>;
	readonly overlays?: ReadonlyArray<BoardOverlay>;
	readonly isLive?: boolean;
}
