import type { PieceTarget } from "../../../../logic/routes";
import type { Orientation, Piece, ScriptStep } from "@tetris-trainer/game";

export interface SlideDemo {
	readonly target: PieceTarget;
	readonly route: "minimal" | ReadonlyArray<ScriptStep>;
}

export const at = (mino: Piece, orientation: Orientation, column: number): PieceTarget => ({
	mino,
	orientation,
	column,
});

export const minimal = (target: PieceTarget): SlideDemo => ({ target, route: "minimal" });
