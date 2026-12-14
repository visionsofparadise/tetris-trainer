import { Mino, placementCells, type Block, type Orientation, type Piece, type Placement } from "@tetris-trainer/game";
import { lockCells, simBoardOf } from "../../../../logic/search/sim/simBoard";
import { fourCount } from "./overlays";
import { NINE_ZERO_WELL, SIX_THREE_WELL, type WellStage } from "./stages";
import type { BoardOverlay } from "../../../../models/Board";

type PlacementRow = readonly [Piece, Orientation, number, number];

export const placed = (rows: ReadonlyArray<PlacementRow>): ReadonlyArray<Placement> =>
	rows.map(([mino, orientation, column, row]) => ({ mino, orientation, column, row }));

export const ghosts = (placements: ReadonlyArray<Placement>): ReadonlyArray<BoardOverlay> =>
	placements.map((placement) => ({
		kind: "ghost",
		cells: placementCells(placement),
		tone: "lime",
		label: placement.mino.toUpperCase(),
	}));

export const countOf = (board: ReadonlyArray<Placement>, stage: WellStage): BoardOverlay =>
	fourCount(
		board.reduce((stack, placement) => lockCells(stack, placementCells(placement), "none").board, simBoardOf([])),
		stage,
	);

export const WELL_I: Placement = { mino: Mino.I, orientation: "right", column: NINE_ZERO_WELL, row: 0 };

export const SPAWN_T: Placement = { mino: Mino.T, orientation: "spawn", column: 3, row: 20 };

export const SPAWN_BOX: ReadonlyArray<Block> = [
	[3, 20],
	[4, 20],
	[5, 20],
	[3, 21],
	[4, 21],
	[5, 21],
];

export const SLOT_T: Placement = { mino: Mino.T, orientation: "reverse", column: 1, row: 4 };

export const BRIDGE_O: Placement = { mino: Mino.O, orientation: "spawn", column: SIX_THREE_WELL, row: 4 };

export const OPEN_WELL: ReadonlyArray<Block> = [
	[SIX_THREE_WELL, 0],
	[SIX_THREE_WELL, 1],
	[SIX_THREE_WELL, 2],
	[SIX_THREE_WELL, 3],
];

export const LEFT_I: Placement = { mino: Mino.I, orientation: "spawn", column: 2, row: 2 };

export const LEFT_T: Placement = { mino: Mino.T, orientation: "spawn", column: 2, row: 3 };

export const SPIKE_I: ReadonlyArray<Block> = [
	[9, 4],
	[9, 5],
	[9, 6],
	[9, 7],
];

export const FLAT_BOX = placed([
	[Mino.L, "spawn", 7, 0],
	[Mino.O, "spawn", 7, 1],
	[Mino.J, "reverse", 7, 2],
]);

export const CLOSED_BOX = placed([
	[Mino.J, "spawn", 7, 4],
	[Mino.S, "right", 7, 5],
	[Mino.L, "left", 8, 5],
]);

export const cellsOf = (placements: ReadonlyArray<Placement>): ReadonlyArray<Block> =>
	placements.flatMap(placementCells);

export const NINE_ZERO_COUNT = placed([
	[Mino.J, "spawn", 0, 0],
	[Mino.T, "spawn", 3, 0],
	[Mino.L, "spawn", 6, 0],
	[Mino.T, "spawn", 1, 1],
	[Mino.T, "right", 5, 1],
	[Mino.S, "spawn", 6, 1],
	[Mino.O, "spawn", 0, 2],
	[Mino.O, "spawn", 3, 2],
]);

export const SIX_THREE_COUNT = placed([
	[Mino.O, "spawn", 0, 0],
	[Mino.O, "spawn", 2, 0],
	[Mino.O, "spawn", 4, 0],
	[Mino.O, "spawn", 0, 2],
	[Mino.O, "spawn", 2, 2],
	[Mino.O, "spawn", 4, 2],
	[Mino.J, "spawn", 7, 0],
	[Mino.S, "right", 7, 1],
	[Mino.L, "left", 8, 1],
]);
