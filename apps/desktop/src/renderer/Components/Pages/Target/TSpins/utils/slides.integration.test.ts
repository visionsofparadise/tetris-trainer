import { deckSlides } from "../../../Slides/utils/deckSlides";
import { TSpinsLearn } from "../Learn";
import type { AppContext } from "../../../../../models/AppContext";
import { Game, Mino, type Placement, placementCells } from "@tetris-trainer/game";
import { describe, expect, it } from "vitest";
import { loadSlide } from "../../../Slides/utils/loadSlide";
import { moveRules } from "../../utils/families";
import { DOUBLE_BOARD, DOUBLE_T, MINI_BOARD, MINI_T, SINGLE_BOARD, TRIPLE_BOARD, TRIPLE_T } from "./slides";
import { DEMO_HANDLING } from "../../../../../utils/demoHandling";
import { generateMoves } from "../../../../../logic/search/moves";
import { simBoardOf } from "../../../../../logic/search/sim/simBoard";
import { cellsKey } from "../../../../../utils/cells";

const T_SPIN_SLIDES = deckSlides(await TSpinsLearn({ context: {} as AppContext }));

const spinsAt = (rows: ReadonlyArray<string>, placement: Placement): Array<string> => {
	const game = loadSlide(new Game(DEMO_HANDLING), { board: [{ rows }] });

	return generateMoves(simBoardOf(game.board), Mino.T, moveRules(true), { handling: DEMO_HANDLING, gravity: 0 })
		.filter(({ cells }) => cellsKey(cells) === cellsKey(placementCells(placement)))
		.map(({ spin, lines }) => `${spin} ${lines}`);
};

describe("T-spin slides", () => {
	it.each([
		["double", DOUBLE_BOARD, DOUBLE_T, "normal 2"],
		["single", SINGLE_BOARD, DOUBLE_T, "normal 1"],
		["mini", MINI_BOARD, MINI_T, "mini 1"],
		["triple", TRIPLE_BOARD, TRIPLE_T, "normal 3"],
	] as const)("marks a T the %s board's spin reaches", (_, rows, placement, spin) => {
		expect(spinsAt(rows, placement)).toContain(spin);
	});

	it("loads every slide", () => {
		for (const slide of T_SPIN_SLIDES) expect(() => loadSlide(new Game(DEMO_HANDLING), slide)).not.toThrow();
	});
});
