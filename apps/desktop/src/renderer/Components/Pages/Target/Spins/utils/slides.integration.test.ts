import { deckSlides } from "../../../Slides/utils/deckSlides";
import { SpinsLearn } from "../Learn";
import type { AppContext } from "../../../../../models/AppContext";
import { Game, Mino, type Placement, placementCells, type ScriptStep } from "@tetris-trainer/game";
import { describe, expect, it } from "vitest";
import { loadSlide } from "../../../Slides/utils/loadSlide";
import { moveRules, type TargetRound } from "../../utils/families";
import { loadRound } from "../../utils/loadRound";
import { J_BOARD, J_SPIN, Z_BEFORE, Z_BLOCKED, Z_BOARD, Z_POPPED, Z_SPIN } from "./slides";
import { DEMO_HANDLING } from "../../../../../utils/demoHandling";
import { generateMoves } from "../../../../../logic/search/moves";
import { simBoardOf } from "../../../../../logic/search/sim/simBoard";
import { cellsKey } from "../../../../../utils/cells";

const SPIN_SLIDES = deckSlides(await SpinsLearn({ context: {} as AppContext }));

const Z_ROUND: TargetRound = {
	family: "s-z",
	seed: 0,
	rows: Z_BOARD,
	mino: Mino.Z,
	target: Z_SPIN,
	goal: { kind: "spin", spin: "mini", lines: 2 },
};

const FRAME_LIMIT = 400;

const lowestRow = (cells: ReadonlyArray<readonly [number, number]>): number => Math.min(...cells.map(([, y]) => y));

const turnedUpright = (stand: ScriptStep, shift: ReadonlyArray<ScriptStep>, turn: ScriptStep) => {
	const game = loadRound(new Game(DEMO_HANDLING), Z_ROUND);
	const floor = lowestRow(Z_BEFORE);

	game.input([stand, ...shift, { hold: "softDrop", frames: FRAME_LIMIT }]);

	for (let frame = 0; frame < FRAME_LIMIT && lowestRow(game.falling.blocks) > floor; frame++) game.step();

	const before = cellsKey(game.falling.blocks);

	game.input([turn]);
	game.step(3);

	return { before, after: cellsKey(game.falling.blocks) };
};

const spinsAt = (rows: ReadonlyArray<string>, placement: Placement): Array<string> => {
	const game = loadSlide(new Game(DEMO_HANDLING), { board: [{ rows }] });

	return generateMoves(simBoardOf(game.board), placement.mino, moveRules(false), {
		handling: DEMO_HANDLING,
		gravity: 0,
	})
		.filter(({ cells }) => cellsKey(cells) === cellsKey(placementCells(placement)))
		.map(({ spin, lines }) => `${spin} ${lines}`);
};

describe("spin slides", () => {
	it.each([
		["Z", Z_BOARD, Z_SPIN],
		["J", J_BOARD, J_SPIN],
	] as const)("marks a %s spot that only a spin reaches, a mini double", (_, rows, placement) => {
		expect(spinsAt(rows, placement)).toEqual(["mini 2"]);
	});

	it.each(Z_BLOCKED)("shows a tried Z turn that hits the stack at column $column", (placement) => {
		const filled = placementCells(placement).filter(([x, y]) => Z_BOARD[Z_BOARD.length - 1 - y]?.[x] === "X");

		expect(filled).not.toEqual([]);
	});

	it("kicks the Z stood up clockwise into the slot with a clockwise turn", () => {
		expect(turnedUpright({ tap: "rotateCW" }, [{ tap: "moveLeft" }], { tap: "rotateCW" })).toEqual({
			before: cellsKey(Z_BEFORE),
			after: cellsKey(placementCells(Z_SPIN)),
		});
	});

	it.each(["rotateCW", "rotateCCW"] as const)("pops the Z stood up counter-clockwise up with %s", (turn) => {
		expect(turnedUpright({ tap: "rotateCCW" }, [], { tap: turn })).toEqual({
			before: cellsKey(Z_BEFORE),
			after: cellsKey(placementCells(Z_POPPED)),
		});
	});

	it("loads every slide", () => {
		for (const slide of SPIN_SLIDES) expect(() => loadSlide(new Game(DEMO_HANDLING), slide)).not.toThrow();
	});
});
