import { BAG, type Piece } from "@tetris-trainer/game";
import { plan, startState } from "./planner";
import type { Build } from "../models/Build";

export type Category = "no-hold" | "hold" | "impossible";

export type OrderFilter = "no-hold" | "with-hold" | "mixed";

const CHANCES: Record<OrderFilter, ReadonlyArray<readonly [Category, number]>> = {
	"no-hold": [["no-hold", 1]],
	"with-hold": [
		["no-hold", 1 / 2],
		["hold", 1 / 2],
	],
	mixed: [
		["no-hold", 1 / 3],
		["hold", 1 / 3],
		["impossible", 1 / 3],
	],
};

const permutations = (pieces: ReadonlyArray<Piece>): Array<Array<Piece>> =>
	pieces.length <= 1
		? [[...pieces]]
		: pieces.flatMap((piece, index) =>
				permutations([...pieces.slice(0, index), ...pieces.slice(index + 1)]).map((rest) => [piece, ...rest]),
			);

export const categorize = (build: Build, order: ReadonlyArray<Piece>): Category => {
	if (plan(build, startState(order), false)) return "no-hold";

	return plan(build, startState(order)) ? "hold" : "impossible";
};

const cache = new WeakMap<Build, Record<Category, Array<Array<Piece>>>>();

export const ordersByCategory = (build: Build): Record<Category, Array<Array<Piece>>> => {
	const cached = cache.get(build);

	if (cached) return cached;

	const orders: Record<Category, Array<Array<Piece>>> = { "no-hold": [], hold: [], impossible: [] };

	for (const order of permutations(BAG)) orders[categorize(build, order)].push(order);

	cache.set(build, orders);

	return orders;
};

const pick = <T>(items: ReadonlyArray<T>, random: () => number): T => {
	const item = items[Math.floor(random() * items.length)];

	if (item === undefined) throw new Error("Cannot pick from an empty list");

	return item;
};

export const pickCategory = (filter: OrderFilter, random = Math.random): Category => {
	const chances = CHANCES[filter];
	let roll = random();

	for (const [category, chance] of chances) {
		if (roll < chance) return category;

		roll -= chance;
	}

	const last = chances.at(-1);

	if (!last) throw new Error(`The ${filter} mode has no categories`);

	return last[0];
};

export const dealOrder = (build: Build, category: Category, random = Math.random): Array<Piece> =>
	pick(ordersByCategory(build)[category], random);
