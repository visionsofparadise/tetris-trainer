import { Mino, BAG, placementCells, type Piece, type Placement } from "@tetris-trainer/game";
import { describe, expect, it } from "vitest";
import { perfectClearHeight, routePerfectClear, searchPerfectClear } from "./perfectClear";
import type { SearchBudget, SearchState } from "./searchState";
import { DEMO_HANDLING } from "../../utils/demoHandling";
import { type MoveRules } from "./moves";
import { emptySimBoard, lockCells, type SimBoard } from "./sim/simBoard";
import { type Mover } from "./moves";

const RULES: MoveRules = {
	allow180: false,
	excluded: {},
	holeFreeOnly: false,
	ceiling: null,
	quadClearsOnly: false,
	deadRows: 0,
};

const MOVER: Mover = { handling: DEMO_HANDLING, gravity: 0 };

const BUDGET: SearchBudget = { nodes: 1_000_000, depth: 10, deadlineMs: null };

const SHAPE: ReadonlyArray<Placement> = [
	{ mino: Mino.J, orientation: "spawn", column: 0, row: 0 },
	{ mino: Mino.O, orientation: "spawn", column: 1, row: 1 },
	{ mino: Mino.L, orientation: "reverse", column: 0, row: 2 },
	{ mino: Mino.Z, orientation: "spawn", column: 6, row: 0 },
	{ mino: Mino.T, orientation: "left", column: 8, row: 0 },
	{ mino: Mino.S, orientation: "spawn", column: 7, row: 2 },
];

const UPRIGHT_I: Placement = { mino: Mino.I, orientation: "right", column: 3, row: 0 };

const boardOf = (placements: ReadonlyArray<Placement>): SimBoard =>
	placements.reduce((board, placement) => lockCells(board, placementCells(placement), "none").board, emptySimBoard());

const prefixes = (pieces: ReadonlyArray<Piece>, length: number): Array<Array<Piece>> =>
	length === 0
		? [[]]
		: pieces.flatMap((piece) =>
				prefixes(
					pieces.filter((other) => other !== piece),
					length - 1,
				).map((rest) => [piece, ...rest]),
			);

const bagStarting = (prefix: ReadonlyArray<Piece>): Array<Piece> => [
	...prefix,
	...BAG.filter((piece) => !prefix.includes(piece)),
];

const stateOf = (board: SimBoard, hold: Piece | null, bag: ReadonlyArray<Piece>): SearchState => {
	const [current, ...queue] = bag;

	if (current === undefined) throw new Error("The bag is empty");

	return { board, current, hold, holdEnabled: true, holdLocked: false, queue: queue.slice(0, 5) };
};

const EXHAUSTIVE_TIMEOUT = 60_000;

const successes = (board: SimBoard, hold: Piece | null): number =>
	prefixes(BAG, 4).filter(
		(prefix) =>
			searchPerfectClear(stateOf(board, hold, bagStarting(prefix)), 4, RULES, MOVER, BUDGET).kind === "reached",
	).length;

describe("perfect clear search", () => {
	it("finds the PCO's height of four rows", () => {
		expect(perfectClearHeight(boardOf(SHAPE))).toBe(4);
	});

	it(
		"clears 711 of 840 second-bag starts with the I in hold, as Hard Drop counts",
		() => {
			expect(successes(boardOf(SHAPE), Mino.I)).toBe(711);
		},
		EXHAUSTIVE_TIMEOUT,
	);

	it(
		"clears 514 of 840 second-bag starts with the I upright, as Hard Drop counts",
		() => {
			expect(successes(boardOf([...SHAPE, UPRIGHT_I]), null)).toBe(514);
		},
		EXHAUSTIVE_TIMEOUT,
	);

	it("keeps a perfect clear within the rows it is given", () => {
		const stacked = boardOf([...SHAPE, UPRIGHT_I, { mino: Mino.J, orientation: "spawn", column: 0, row: 4 }]);
		const state = stateOf(stacked, null, [Mino.T, Mino.S, Mino.Z, Mino.O, Mino.L, Mino.I, Mino.J]);

		expect(searchPerfectClear(state, 4, RULES, MOVER, BUDGET).kind).toBe("beyond");
	});

	it("returns a route that empties the board", () => {
		const start = stateOf(boardOf(SHAPE), Mino.I, [Mino.T, Mino.J, Mino.S, Mino.Z, Mino.O, Mino.L, Mino.I]);
		const route = routePerfectClear(start, 4, RULES, MOVER, BUDGET);

		expect(route).toHaveLength(4);

		const end = (route ?? []).reduce((board, { move }) => lockCells(board, move.cells, move.spin).board, start.board);

		expect(end.rows.every((row) => row === 0)).toBe(true);
	});
});
