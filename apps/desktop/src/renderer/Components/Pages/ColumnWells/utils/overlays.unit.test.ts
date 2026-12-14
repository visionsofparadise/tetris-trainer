import { Mino } from "@tetris-trainer/game";
import { describe, expect, it } from "vitest";
import { fourCount } from "./overlays";
import { wellStage } from "./stages";
import { simBoardOf, type SimBoard } from "../../../../logic/search/sim/simBoard";
import type { BoardOverlay } from "../../../../models/Board";

const boardOf = (rows: ReadonlyArray<string>): SimBoard =>
	simBoardOf([...rows].reverse().map((row) => [...row].map((cell) => (cell === "#" ? Mino.GARBAGE : null))));

const rowOf = (overlay: BoardOverlay | undefined): number => (overlay?.kind === "rowLine" ? overlay.row : -1);

describe("Column wells row lines", () => {
	it("draws the four-count at the top edge of the four rows from the well floor up", () => {
		const stage = wellStage("nine-zero");

		expect(rowOf(fourCount(simBoardOf([]), stage))).toBe(3);
		expect(rowOf(fourCount(boardOf(["#.........", "##########"]), stage))).toBe(4);
	});
});
