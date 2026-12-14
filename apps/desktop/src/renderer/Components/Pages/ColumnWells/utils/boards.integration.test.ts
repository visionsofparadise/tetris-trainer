import { DEFAULT_CONFIG, Game, Mino } from "@tetris-trainer/game";
import { describe, expect, it } from "vitest";
import { emptyOpening, loadOpening } from "./boards";

const SKEWED: ReadonlyArray<Mino> = [Mino.S, Mino.Z];

const opener = (seed: number): ReadonlyArray<Mino> => {
	const game = loadOpening(new Game(DEFAULT_CONFIG.handling), { board: [], queue: [], seed });

	return [game.falling.mino, ...game.next.slice(0, 1)];
};

describe("clean openings", () => {
	it("deals past a bag that opens with S and Z", () => {
		const seed = Array.from({ length: 500 }, (_, index) => index + 1).find((candidate) =>
			opener(candidate).every((mino) => SKEWED.includes(mino)),
		);

		if (seed === undefined) throw new Error("No skewed opening in the first 500 seeds");

		const opening = emptyOpening(seed);

		expect(opening.seed).not.toBe(seed);
		expect(opener(opening.seed).every((mino) => SKEWED.includes(mino))).toBe(false);
	});
});
