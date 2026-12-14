import { deckSlides } from "../../../Slides/utils/deckSlides";
import { NumberOneLearn } from "../Learn";
import type { AppContext } from "../../../../../models/AppContext";
import { DEFAULT_CONFIG, Game, Mino, type Piece } from "@tetris-trainer/game";
import { describe, expect, it } from "vitest";
import { buildProblems, playPlan, playRound } from "../../utils/buildChecks";
import { planScript } from "../../utils/openerScript";
import { categorize, ordersByCategory, type Category } from "../../utils/orders";
import { plan } from "../../utils/planner";
import { declareImpossible, dealPractice, initialPractice, type PracticeSession } from "../../utils/practiceSession";
import { slideProblems } from "../../utils/slideChecks";
import { NUMBER_ONE_BUILD } from "./build";

const NUMBER_ONE_SLIDES = deckSlides(await NumberOneLearn({ context: {} as AppContext }));

const { J, I, O, L, Z, S, T } = Mino;

const FAST = { keyWait: 0, decisionWait: 0 };
const HANDLING = { ...DEFAULT_CONFIG.handling, sdf: 41 };

const SUPPORTS: Partial<Record<Piece, ReadonlyArray<Piece>>> = {
	[I]: [J],
	[L]: [O],
	[Z]: [O],
	[S]: [Z],
	[T]: [J, I, O, L, Z, S],
};

const comesBefore = (order: ReadonlyArray<Piece>, first: Piece, second: Piece): boolean =>
	order.indexOf(first) < order.indexOf(second);

const sourcePairs = (order: ReadonlyArray<Piece>): boolean =>
	comesBefore(order, O, L) && comesBefore(order, Z, S) && comesBefore(order, J, I);

const twoWait = (order: ReadonlyArray<Piece>): boolean => {
	const placed: Array<Piece> = [];
	let waiting: Array<Piece> = [];
	const isReady = (piece: Piece) => (SUPPORTS[piece] ?? []).every((support) => placed.includes(support));

	for (const piece of order) {
		waiting.push(piece);

		for (let ready = waiting.find(isReady); ready; ready = waiting.find(isReady)) {
			placed.push(ready);
			waiting = waiting.filter((held) => held !== ready);
		}

		if (waiting.length > 1) return true;
	}

	return false;
};

const joined = (orders: ReadonlyArray<ReadonlyArray<Piece>>): Array<string> =>
	orders.map((order) => order.join("")).sort();

const practice = (category: Category): PracticeSession => {
	const session = initialPractice(NUMBER_ONE_BUILD, new Game(HANDLING));

	dealPractice(session, NUMBER_ONE_BUILD, HANDLING, category);
	session.game.resume();

	return session;
};

describe("Number One", () => {
	it("loads every slide and builds every planned order into its positions", () => {
		expect([...slideProblems(NUMBER_ONE_SLIDES), ...buildProblems(NUMBER_ONE_BUILD)]).toEqual([]);
	});

	it("finishes every buildable order with a T-spin double worth 4 attack", () => {
		const { "no-hold": noHold, hold } = ordersByCategory(NUMBER_ONE_BUILD);
		const misses = [...noHold, ...hold].filter((order) => {
			const spin = playPlan(NUMBER_ONE_BUILD, order).find(({ placement }) => placement.mino === T);

			return spin?.lines !== 2 || spin.spin !== "normal" || spin.attack !== 4;
		});

		expect(misses).toEqual([]);
	});

	it("builds without hold exactly when the source's pairs hold, the O precedes the Z and the T comes last", () => {
		const { "no-hold": noHold, hold, impossible } = ordersByCategory(NUMBER_ONE_BUILD);
		const all = [...noHold, ...hold, ...impossible];
		const ruled = all.filter((order) => sourcePairs(order) && comesBefore(order, O, Z) && order.at(-1) === T);

		expect(all.filter(sourcePairs)).toHaveLength(630);
		expect(joined(noHold)).toEqual(joined(ruled));
		expect(noHold).toHaveLength(45);
	});

	it("is impossible exactly when two drawn pieces would wait at the same time", () => {
		const { "no-hold": noHold, hold, impossible } = ordersByCategory(NUMBER_ONE_BUILD);

		expect(joined(impossible)).toEqual(joined([...noHold, ...hold, ...impossible].filter(twoWait)));
		expect([noHold.length, hold.length, impossible.length]).toEqual([45, 803, 4192]);
	});

	it("shows an impossible order on the slide that asks whether it is possible", () => {
		const queues = NUMBER_ONE_SLIDES.flatMap(({ queue }) => (queue ? [queue] : []));

		expect(queues.map((queue) => categorize(NUMBER_ONE_BUILD, queue))).toEqual(["impossible"]);
	});

	it("plays a dealt hold order to a clear and marks an impossible call right only when the order can't be built", () => {
		const session = practice("hold");

		session.game.input(planScript(plan(NUMBER_ONE_BUILD, session.state) ?? [], FAST));
		playRound(session);

		const impossible = practice("impossible");
		const possible = practice("no-hold");

		declareImpossible(impossible, NUMBER_ONE_BUILD, HANDLING);
		declareImpossible(possible, NUMBER_ONE_BUILD, HANDLING);

		expect(session.clears).toBe(1);
		expect(impossible.clears).toBe(1);
		expect(possible.mistake?.kind).toBe("possible");
	});
});
