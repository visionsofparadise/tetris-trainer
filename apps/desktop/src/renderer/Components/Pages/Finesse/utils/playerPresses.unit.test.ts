import { describe, expect, it } from "vitest";
import { playerPresses } from "./playerPresses";
import { DEFAULT_CONFIG, type GameKey, type KeyPress } from "@tetris-trainer/game";

const WITH_180 = { handling: DEFAULT_CONFIG.handling, allow180: true };
const WITHOUT_180 = { handling: DEFAULT_CONFIG.handling, allow180: false };

const press = (key: GameKey, down: number, up = down + 1, source: KeyPress["source"] = "user"): KeyPress => ({
	key,
	source,
	down,
	up,
	blocked: false,
	carried: false,
});

describe("playerPresses", () => {
	it("counts the player's shift and rotation keydowns", () => {
		const presses = [
			press("moveLeft", 0, 20),
			press("rotateCW", 21),
			press("moveRight", 23),
			press("moveRight", 25, 26, "script"),
			press("softDrop", 27, 30),
			press("hold", 31),
			press("hardDrop", 32, 32),
		];

		expect(playerPresses(presses, WITH_180)).toBe(3);
	});

	it("leaves out a DAS carried over from the previous piece", () => {
		const carried = { ...press("moveLeft", 0, 20), carried: true };

		expect(playerPresses([carried, press("rotateCW", 21)], WITH_180)).toBe(1);
	});

	it("counts two same-direction rotation taps as one with 180 bound", () => {
		const twice = [press("rotateCW", 0), press("rotateCW", 2), press("moveLeft", 4)];

		expect(playerPresses(twice, WITH_180)).toBe(2);
		expect(playerPresses(twice, WITHOUT_180)).toBe(3);
	});

	it("pairs only consecutive taps of one direction", () => {
		expect(playerPresses([press("rotateCW", 0), press("rotateCCW", 2)], WITH_180)).toBe(2);
		expect(playerPresses([press("rotateCW", 0), press("moveLeft", 2), press("rotateCW", 4)], WITH_180)).toBe(3);
		expect(playerPresses([press("rotateCCW", 0), press("rotateCCW", 2), press("rotateCCW", 4)], WITH_180)).toBe(2);
		expect(playerPresses([press("rotate180", 0), press("rotate180", 2)], WITH_180)).toBe(2);
	});
});
