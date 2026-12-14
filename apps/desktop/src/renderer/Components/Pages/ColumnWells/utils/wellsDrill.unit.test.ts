import { describe, expect, it } from "vitest";
import { wellStage, type WellStageId } from "./stages";
import { wellsProgress } from "./progress";
import { isGoalMet, replayRound, type WellsState } from "./wellsDrill";

const stateOf = (id: WellStageId, lines: number, mistakes: number): WellsState => ({
	stage: wellStage(id),
	seed: 7,
	round: 2,
	opening: { board: [], queue: [], seed: 7 },
	lines,
	mistakes,
	search: null,
});

describe("Column wells drill", () => {
	it("passes a stage at 40 lines with no mistake", () => {
		expect(isGoalMet(stateOf("nine-zero", 40, 0))).toBe(true);
		expect(isGoalMet(stateOf("nine-zero", 40, 1))).toBe(false);
		expect(isGoalMet(stateOf("nine-zero", 36, 0))).toBe(false);
	});

	it("replays a round from its start with the counts cleared", () => {
		const state = stateOf("six-three", 12, 1);

		expect(replayRound(state)).toEqual({ ...state, lines: 0, mistakes: 0 });
		expect(replayRound(state).opening).toBe(state.opening);
	});

	it("reads progress as lines, capped at the goal", () => {
		expect(wellsProgress(stateOf("six-three", 44, 0))).toEqual({ label: "Lines", value: "40 / 40" });
	});
});
