import type { BoardSlide } from "../../models/BoardSlide";
import type { Piece, Placement, ScriptStep } from "@tetris-trainer/game";

interface Tuck {
	readonly under: ReadonlyArray<Piece>;
	readonly description: string;
	readonly keys: ReadonlyArray<ScriptStep>;
}

export interface Position {
	readonly placement: Placement;
	readonly after: ReadonlyArray<Piece>;
	readonly before?: ReadonlyArray<Piece>;
	readonly description: string;
	readonly keys?: ReadonlyArray<ScriptStep>;
	readonly tuck?: Tuck;
}

interface Keep {
	readonly piece: Piece;
	readonly reason: string;
}

export interface Opener {
	readonly name: string;
	readonly positions: ReadonlyArray<Position>;
	readonly optional: ReadonlyArray<Piece>;
	readonly keep?: Keep;
	readonly slides: ReadonlyArray<BoardSlide>;
}
