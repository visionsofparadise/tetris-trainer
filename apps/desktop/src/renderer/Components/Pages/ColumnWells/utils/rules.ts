import { BAG, Mino, type Block, type Piece } from "@tetris-trainer/game";
import { deadRows } from "./boardFacts";
import type { WellStage } from "./stages";
import type { MoveRules } from "../../../../logic/search/moves";
import type { Mover } from "../../../../logic/search/moves";
import type { QuadGoal } from "../../../../logic/search/quad";
import type { SimBoard } from "../../../../logic/search/sim/simBoard";
import type { Player } from "../../Drill/models/Player";

export const WELLS_GRAVITY = 0.02;

export const THREE_SIDE: ReadonlyArray<number> = [7, 8, 9];

const LEFT_PIECES: ReadonlyArray<Piece> = [Mino.T, Mino.I];

export const goalOf = ({ well }: WellStage): QuadGoal => ({ well });

export const moverOf = ({ handling }: Player): Mover => ({ handling, gravity: WELLS_GRAVITY });

const excludedFor = (stage: WellStage, mino: Piece): ReadonlyArray<number> => [
	...(mino === Mino.I ? [] : [stage.well]),
	...(stage.layout === "6-3" && LEFT_PIECES.includes(mino) ? THREE_SIDE : []),
];

export const wellsRules = (stage: WellStage, allow180: boolean, board: SimBoard): MoveRules => ({
	allow180,
	excluded: Object.fromEntries(BAG.map((mino) => [mino, excludedFor(stage, mino)])),
	holeFreeOnly: true,
	ceiling: null,
	quadClearsOnly: true,
	deadRows: deadRows(board, stage.well),
});

export const isWellMove = (
	mino: Piece,
	cells: ReadonlyArray<Block>,
	lines: number,
	stage: WellStage,
	board: SimBoard,
): boolean =>
	cells.some(([x, y]) => x === stage.well && y >= deadRows(board, stage.well)) && (mino !== Mino.I || lines === 0);

export const isWrongSide = (mino: Piece, cells: ReadonlyArray<Block>, stage: WellStage): boolean =>
	stage.layout === "6-3" && LEFT_PIECES.includes(mino) && cells.some(([x]) => THREE_SIDE.includes(x));
