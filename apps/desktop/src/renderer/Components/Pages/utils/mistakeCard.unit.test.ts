import { Mino, type Block, type Placement } from "@tetris-trainer/game";
import { describe, expect, it } from "vitest";
import { mistakeCardMarks } from "./mistakeCard";

const T_TARGET: Placement = { mino: Mino.T, orientation: "spawn", column: 0, row: 0 };

const T_CELLS: ReadonlyArray<Block> = [
	[1, 1],
	[0, 0],
	[1, 0],
	[2, 0],
];

describe("mistakeCardMarks", () => {
	it("marks only the target when the piece sits on it", () => {
		expect(mistakeCardMarks({ placed: T_CELLS, best: T_TARGET })).toEqual([
			{ cells: expect.any(Array), tone: "target" },
		]);
	});
});
