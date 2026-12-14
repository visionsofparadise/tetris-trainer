import { describe, expect, it } from "vitest";
import { restoreNavigation, START, toward } from "./navigation";
import type { View } from "../models/View";

const PRACTICE = "tki-3/practice";

const VIEWS: ReadonlyArray<View> = ["free-play", "settings", PRACTICE];

describe("toward", () => {
	it("opens settings from a page and closes back to it", () => {
		const settings = toward({ view: PRACTICE, back: PRACTICE }, "settings");

		expect(settings).toEqual({ view: "settings", back: PRACTICE });
		expect(toward(settings, "settings").view).toBe(PRACTICE);
	});

	it("moves straight to any other view", () => {
		expect(toward(START, PRACTICE)).toEqual({ view: PRACTICE, back: PRACTICE });
	});
});

describe("restoreNavigation", () => {
	it("reopens a known view from the address hash", () => {
		expect(restoreNavigation(VIEWS, `#${PRACTICE}`)).toEqual({ view: PRACTICE, back: PRACTICE });
		expect(restoreNavigation(VIEWS, "#settings")).toEqual({ view: "settings", back: "free-play" });
	});

	it("starts at free play for an empty or unknown hash", () => {
		expect(restoreNavigation(VIEWS, "")).toEqual(START);
		expect(restoreNavigation(VIEWS, "#gone/learn")).toEqual(START);
	});
});
