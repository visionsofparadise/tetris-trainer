import { Mino, type Block, type Placement } from "@tetris-trainer/game";
import type { BoardOverlay } from "../../../../../models/Board";

export const DOUBLE_BOARD = ["XXXX......", "XXX...XXXX", "XXXX.XXXXX"];

export const DOUBLE_T: Placement = { mino: Mino.T, orientation: "reverse", column: 3, row: 0 };

export const SINGLE_BOARD = ["XXXX......", "XXX...XX.X", "XXXX.XXXXX"];

export const MINI_BOARD = ["....XXXXXX", "X..XXXXXXX", "...XXXXXXX"];

export const MINI_T: Placement = { mino: Mino.T, orientation: "spawn", column: 0, row: 0 };

export const TRIPLE_BOARD = ["XXXX......", "XXX.......", "XXX.XXXXXX", "XXX..XXXXX", "XXX.XXXXXX"];

export const TRIPLE_T: Placement = { mino: Mino.T, orientation: "right", column: 3, row: 0 };

export const OVERHANG: ReadonlyArray<Block> = [[3, 2]];

export const FILLED_CORNERS: ReadonlyArray<Block> = [
	[3, 0],
	[5, 0],
	[3, 2],
];

export const OPEN_CORNER: ReadonlyArray<Block> = [[5, 2]];

export const MINI_FILLED: ReadonlyArray<Block> = [[0, 1]];

export const MINI_OPEN: ReadonlyArray<Block> = [[2, 1]];

export const GAP: ReadonlyArray<Block> = [[8, 1]];

export const TRIPLE_OVERHANG: ReadonlyArray<Block> = [[3, 4]];

export const UNDER: Placement = { mino: Mino.T, orientation: "spawn", column: 3, row: 3 };

export const tint = (cells: ReadonlyArray<Block>): BoardOverlay => ({ kind: "tint", cells, tone: "lime" });

export const ghost = (cells: ReadonlyArray<Block>, tone: "lime" | "pink", label: string | null): BoardOverlay => ({
	kind: "ghost",
	cells,
	tone,
	label,
});
