import { DEFAULT_CONFIG } from "@tetris-trainer/game";
import { describe, expect, it } from "vitest";
import { playerOf } from "../../utils/player";
import { describeWells } from "./describe";
import { DEV_BOARDS, devBoardNamed, devDeal, devDescribe, devOpening, devStart } from "./devBoards";
import { wellStage } from "./stages";

const PLAYER = playerOf(DEFAULT_CONFIG);

const SEED = 7;

const DEV = DEV_BOARDS["lines-pass"];

describe("Column wells dev boards", () => {
	it("finds a board by its query name", () => {
		expect(devBoardNamed("lines-pass")).toBe(DEV);
		expect(devBoardNamed("six-three")).toBeNull();
		expect(devBoardNamed(null)).toBeNull();
	});

	it("starts and replays its stage on one opening with the board's lines, and describes its play", () => {
		const started = devStart(DEV)(wellStage(DEV.stage), SEED);
		const { state } = devDeal(DEV)(started, PLAYER, "same");
		const described = JSON.parse(devDescribe(DEV)(state, PLAYER)) as { readonly play: ReadonlyArray<unknown> };

		expect(started.opening).toBe(devOpening(DEV));
		expect(state.opening).toBe(started.opening);
		expect(state.lines).toBe(36);
		expect(described).toMatchObject({ stage: "nine-zero", round: 0, seed: 1, lines: 36, mistakes: 0 });
		expect(described.play.length).toBeGreaterThan(0);
	});

	it("leaves another stage and the next round on their own boards", () => {
		const other = devStart(DEV)(wellStage("six-three"), SEED);
		const { state: next } = devDeal(DEV)(devStart(DEV)(wellStage(DEV.stage), SEED), PLAYER, "next");

		expect(other.opening).not.toBe(devOpening(DEV));
		expect(next.opening).not.toBe(devOpening(DEV));
		expect(next.lines).toBe(0);
		expect(devDescribe(DEV)(next, PLAYER)).toBe(describeWells(next));
	});
});
