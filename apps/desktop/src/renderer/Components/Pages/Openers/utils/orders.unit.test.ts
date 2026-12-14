import { describe, expect, it } from "vitest";
import { TKI_BUILD } from "../Tki/utils/build";
import { categorize, dealOrder, pickCategory, type Category, type OrderFilter } from "./orders";

const ROLLS = [0, 0.2, 0.4, 0.6, 0.8, 0.99];

const picked = (filter: OrderFilter): Array<Category> => ROLLS.map((roll) => pickCategory(filter, () => roll));

describe("pickCategory", () => {
	it("picks no-hold every time in No hold", () => {
		expect(picked("no-hold")).toEqual(["no-hold", "no-hold", "no-hold", "no-hold", "no-hold", "no-hold"]);
	});

	it("picks no-hold or hold by half in With hold", () => {
		expect(picked("with-hold")).toEqual(["no-hold", "no-hold", "no-hold", "hold", "hold", "hold"]);
	});

	it("picks no-hold, hold or impossible by a third in With impossible", () => {
		expect(picked("mixed")).toEqual(["no-hold", "no-hold", "hold", "hold", "impossible", "impossible"]);
	});
});

describe("dealOrder", () => {
	it.each<Category>(["no-hold", "hold", "impossible"])("deals a %s order when asked for one", (category) => {
		expect(
			ROLLS.map((roll) =>
				categorize(
					TKI_BUILD,
					dealOrder(TKI_BUILD, category, () => roll),
				),
			),
		).toEqual(ROLLS.map(() => category));
	});
});
