import { Mino, type Block, type Placement } from "@tetris-trainer/game";
import type { BoardOverlay } from "../../../../../models/Board";
import type { Tone } from "../../../../../models/Tone";

export const Z_BOARD = [".....XX...", "XXX..XXX.X", "XXX..XXXXX", "XXXX..XXXX"];

export const Z_SPIN: Placement = { mino: Mino.Z, orientation: "reverse", column: 3, row: 0 };

export const PLAIN_TURN: Placement = { ...Z_SPIN, column: 2, row: 1 };

export const FIRST_KICK: Placement = { ...Z_SPIN, column: 3, row: 1 };

export const Z_BLOCKED: ReadonlyArray<Placement> = [PLAIN_TURN, FIRST_KICK];

export const Z_POPPED: Placement = { mino: Mino.Z, orientation: "reverse", column: 2, row: 2 };

export const Z_BEFORE: ReadonlyArray<Block> = [
	[4, 3],
	[4, 2],
	[3, 2],
	[3, 1],
];

export const J_BOARD = ["........X.", "X..X..XXX.", "XX...XXXXX", "XXXX.XXXXX"];

export const J_SPIN: Placement = { mino: Mino.J, orientation: "reverse", column: 2, row: 0 };

export const J_BEFORE: ReadonlyArray<Block> = [
	[3, 3],
	[2, 3],
	[2, 2],
	[2, 1],
];

export const ghost = (cells: ReadonlyArray<Block>, label: string | null, tone: Tone = "lime"): BoardOverlay => ({
	kind: "ghost",
	cells,
	tone,
	label,
});

export const start = ghost(Z_BEFORE, null, "muted");
