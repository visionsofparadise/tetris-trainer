import { describe, expect, it } from "vitest";
import { TKI } from "../tki";
import { categorize, dealOrder, type Category, type OrderFilter } from "./orders";

const RANDOMS = [0, 0.4, 0.6, 0.99];

const categoriesDealt = (filter: OrderFilter): Array<Category> => [
	...new Set(
		RANDOMS.map((value) =>
			categorize(
				TKI,
				dealOrder(TKI, filter, () => value),
			),
		),
	),
];

describe("dealOrder", () => {
	it("deals only no-hold orders in No hold", () => {
		expect(categoriesDealt("no-hold")).toEqual(["no-hold"]);
	});

	it("deals no-hold and hold orders in With hold", () => {
		expect(categoriesDealt("with-hold")).toEqual(["no-hold", "hold"]);
	});

	it("deals no-hold, hold and impossible orders in With impossible", () => {
		expect(categoriesDealt("mixed")).toEqual(["no-hold", "hold", "impossible"]);
	});
});
