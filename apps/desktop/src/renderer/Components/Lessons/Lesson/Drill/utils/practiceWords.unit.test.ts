import { DEFAULT_CONFIG } from "@tetris-trainer/game";
import { describe, expect, it } from "vitest";
import { practiceWords } from "./practiceWords";

const LABELS = { next: "Next run", resume: "Continue" };

describe("practice words", () => {
	it("offers a piece restart while playing and a retry plus the next round on a mistake", () => {
		expect(practiceWords(DEFAULT_CONFIG, LABELS, { isMistake: false, isRestart: false, resumes: false })).toEqual({
			retryLabel: "Restart the piece",
			continueLabel: "Next run",
			hints: ["R to restart the piece", "Esc to pause"],
		});
		expect(practiceWords(DEFAULT_CONFIG, LABELS, { isMistake: true, isRestart: false, resumes: false })).toEqual({
			retryLabel: "Retry the piece",
			continueLabel: "Next run",
			hints: ["SPC for the next run", "R to retry the piece", "Esc to pause"],
		});
	});

	it("names the resume when a mistake can play on", () => {
		expect(practiceWords(DEFAULT_CONFIG, LABELS, { isMistake: true, isRestart: false, resumes: true })).toEqual({
			retryLabel: "Retry the piece",
			continueLabel: "Continue",
			hints: ["SPC to continue", "R to retry the piece", "Esc to pause"],
		});
	});

	it("restarts the run by either key on a mistake in a restart stage", () => {
		expect(practiceWords(DEFAULT_CONFIG, LABELS, { isMistake: true, isRestart: true, resumes: false })).toEqual({
			retryLabel: "Restart the run",
			continueLabel: "Next run",
			hints: ["SPC or R to restart the run", "Esc to pause"],
		});
	});
});
