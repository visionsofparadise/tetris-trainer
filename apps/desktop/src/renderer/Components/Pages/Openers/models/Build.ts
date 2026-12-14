import type { Piece, Placement, ScriptStep } from "@tetris-trainer/game";
import type { ReactNode } from "react";

interface Tuck {
	readonly under: ReadonlyArray<Piece>;
	readonly description: ReactNode;
	readonly keys: ReadonlyArray<ScriptStep>;
}

export interface Position {
	readonly placement: Placement;
	readonly after: ReadonlyArray<Piece>;
	readonly before?: ReadonlyArray<Piece>;
	readonly description: ReactNode;
	readonly keys?: ReadonlyArray<ScriptStep>;
	readonly tuck?: Tuck;
}

interface Keep {
	readonly piece: Piece;
	readonly reason: ReactNode;
}

type Finish = "perfect-clear";

export interface Build {
	readonly positions: ReadonlyArray<Position>;
	readonly optional: ReadonlyArray<Piece>;
	readonly keep?: Keep;
	readonly finish?: Finish;
}
