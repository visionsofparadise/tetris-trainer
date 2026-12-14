import {
	Game,
	Mino,
	placementCells,
	type GameEvent,
	type Piece,
	type Placement,
	type ScriptStep,
} from "@tetris-trainer/game";
import { generateMoves, type MoveRules } from "../../../../logic/search/moves";
import { searchStateOf } from "../../../../logic/search/searchStateOf";
import { cellsKey } from "../../../../utils/cells";
import { loadOpening, type WellsOpening } from "./boards";
import { describeWells } from "./describe";
import { moverOf } from "./rules";
import { dealWells, startWells, type WellsState } from "./wellsDrill";
import type { WellStageId } from "./stages";
import type { Player } from "../../Drill/models/Player";

export interface DevBoard {
	readonly stage: WellStageId;
	readonly board: ReadonlyArray<GameEvent>;
	readonly queue: ReadonlyArray<Piece>;
	readonly play: Placement;
	readonly lines?: number;
}

const OPEN_RULES: MoveRules = {
	allow180: true,
	excluded: {},
	holeFreeOnly: false,
	ceiling: null,
	quadClearsOnly: false,
	deadRows: 0,
};

const BAG_TAIL: ReadonlyArray<Piece> = [Mino.T, Mino.I, Mino.J, Mino.Z, Mino.S];

const ALTERNATING: ReadonlyArray<GameEvent> = [
	{ column: 9, amount: 1 },
	{ mino: Mino.L, orientation: "right", column: 0, row: 1 },
	{ mino: Mino.T, orientation: "left", column: 1, row: 1 },
	{ mino: Mino.Z, orientation: "right", column: 3, row: 1 },
	{ mino: Mino.T, orientation: "spawn", column: 4, row: 1 },
];

export type DevBoardName = "well-blocked" | "wrong-side" | "hole" | "homeless" | "non-quad-clear" | "lines-pass";

export const DEV_BOARDS: Readonly<Record<DevBoardName, DevBoard>> = {
	"well-blocked": {
		stage: "nine-zero",
		board: [],
		queue: [Mino.O, ...BAG_TAIL],
		play: { mino: Mino.O, orientation: "spawn", column: 8, row: 0 },
	},
	"wrong-side": {
		stage: "six-three",
		board: [],
		queue: [Mino.T, Mino.O, ...BAG_TAIL],
		play: { mino: Mino.T, orientation: "spawn", column: 7, row: 0 },
	},
	hole: {
		stage: "nine-zero",
		board: [],
		queue: [Mino.S, Mino.O, ...BAG_TAIL],
		play: { mino: Mino.S, orientation: "spawn", column: 0, row: 0 },
	},
	homeless: {
		stage: "nine-zero",
		board: ALTERNATING,
		queue: [Mino.I, Mino.O, ...BAG_TAIL],
		play: { mino: Mino.I, orientation: "right", column: 8, row: 1 },
	},
	"non-quad-clear": {
		stage: "nine-zero",
		board: [
			{ column: 9, amount: 2 },
			{ mino: Mino.J, orientation: "spawn", column: 0, row: 2 },
		],
		queue: [Mino.I, Mino.O, ...BAG_TAIL],
		play: { mino: Mino.I, orientation: "right", column: 9, row: 0 },
	},
	"lines-pass": {
		stage: "nine-zero",
		board: [{ column: 9, amount: 4 }],
		queue: [Mino.I, Mino.O, ...BAG_TAIL],
		play: { mino: Mino.I, orientation: "right", column: 9, row: 0 },
		lines: 36,
	},
};

const DEV_SEED = 1;

const OPENINGS = new WeakMap<DevBoard, WellsOpening>();

export const devOpening = (dev: DevBoard): WellsOpening => {
	const known = OPENINGS.get(dev);

	if (known) return known;

	const opening: WellsOpening = { board: dev.board, queue: dev.queue, seed: DEV_SEED };

	OPENINGS.set(dev, opening);

	return opening;
};

const isDevName = (name: string): name is DevBoardName => name in DEV_BOARDS;

export const devBoardNamed = (name: string | null): DevBoard | null =>
	name !== null && isDevName(name) ? DEV_BOARDS[name] : null;

export const devKeys = (dev: DevBoard, opening: WellsOpening, player: Player): ReadonlyArray<ScriptStep> => {
	const { board } = searchStateOf(loadOpening(new Game(player.handling, opening.seed), opening));
	const target = cellsKey(placementCells(dev.play));
	const move = generateMoves(board, dev.play.mino, OPEN_RULES, moverOf(player)).find(
		({ cells }) => cellsKey(cells) === target,
	);

	return move?.keys ?? [];
};

const isOn = (dev: DevBoard, { opening }: WellsState): boolean => opening === devOpening(dev);

export const devStart =
	(dev: DevBoard): typeof startWells =>
	(stage, seed) => {
		const state = startWells(stage, seed);

		return stage.id === dev.stage ? { ...state, opening: devOpening(dev) } : state;
	};

export const devDeal =
	(dev: DevBoard): typeof dealWells =>
	(state, round) => {
		const dealt = dealWells(state, round);

		return isOn(dev, dealt) ? { ...dealt, lines: dev.lines ?? 0 } : dealt;
	};

export const devDescribe =
	(dev: DevBoard) =>
	(state: WellsState, player: Player): string => {
		const base = describeWells(state);

		if (!isOn(dev, state)) return base;

		return JSON.stringify({ ...(JSON.parse(base) as object), play: devKeys(dev, devOpening(dev), player) });
	};
