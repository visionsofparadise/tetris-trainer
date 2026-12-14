import { describe, expect, it } from "vitest";
import { DEFAULT_CONFIG } from "./config";
import { isDasPress, pressesToSteps, type KeyPress } from "./inputs";
import type { GameKey } from "./script";

const HANDLING = DEFAULT_CONFIG.handling;

const press = (key: GameKey, down: number, up = down + 1, source: KeyPress["source"] = "user"): KeyPress => ({
	key,
	source,
	down,
	up,
	blocked: false,
	carried: false,
});

describe("isDasPress", () => {
	it("counts a shift held at least the DAS frames", () => {
		expect(isDasPress(press("moveLeft", 0, HANDLING.das), HANDLING)).toBe(true);
		expect(isDasPress(press("moveRight", 4, 4 + HANDLING.das - 1), HANDLING)).toBe(false);
	});

	it("leaves out keys other than shifts", () => {
		expect(isDasPress(press("rotateCW", 0, 40), HANDLING)).toBe(false);
		expect(isDasPress(press("softDrop", 0, 40), HANDLING)).toBe(false);
	});
});

describe("pressesToSteps", () => {
	it("turns the player's shifts and rotations into steps by down frame", () => {
		const presses = [
			press("rotateCW", 14),
			press("moveLeft", 0, 12),
			press("moveRight", 20),
			press("rotate180", 22),
			press("rotateCCW", 24),
		];

		expect(pressesToSteps(presses, HANDLING)).toEqual([
			{ das: "moveLeft" },
			{ tap: "rotateCW" },
			{ tap: "moveRight" },
			{ tap: "rotate180" },
			{ tap: "rotateCCW" },
		]);
	});

	it("omits drops, hold and scripted presses", () => {
		const presses = [
			press("hold", 0),
			press("moveLeft", 2, 3, "script"),
			press("softDrop", 4, 10),
			press("moveRight", 11),
			press("hardDrop", 13, 13),
		];

		expect(pressesToSteps(presses, HANDLING)).toEqual([{ tap: "moveRight" }]);
	});
});

describe("pressesToSteps of a carried DAS", () => {
	it("leaves out a DAS carried over from the previous piece", () => {
		const carried = { ...press("moveLeft", 0, 20), carried: true };

		expect(pressesToSteps([carried, press("rotateCW", 21)], HANDLING)).toEqual([{ tap: "rotateCW" }]);
	});
});
