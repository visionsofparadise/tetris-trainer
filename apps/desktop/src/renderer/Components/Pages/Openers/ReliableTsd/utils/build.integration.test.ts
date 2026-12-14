import { deckSlides } from "../../../Slides/utils/deckSlides";
import { ReliableTsdLearn } from "../Learn";
import type { AppContext } from "../../../../../models/AppContext";
import { glyphText } from "../../../../Board/Pieces/utils/glyphText";
import { DEFAULT_CONFIG, Game, Mino, type Piece } from "@tetris-trainer/game";
import { describe, expect, it } from "vitest";
import { buildProblems, playPlan, playRound } from "../../utils/buildChecks";
import { planScript } from "../../utils/openerScript";
import { categorize, ordersByCategory, type Category } from "../../utils/orders";
import { isComplete, judge, plan, startState } from "../../utils/planner";
import {
	declareImpossible,
	dealPractice,
	initialPractice,
	retryMistake,
	type PracticeSession,
} from "../../utils/practiceSession";
import { slideProblems } from "../../utils/slideChecks";
import { RELIABLE_TSD_BUILD } from "./build";
import { dropSteps } from "../../../../../logic/routes";

const RELIABLE_TSD_SLIDES = deckSlides(await ReliableTsdLearn({ context: {} as AppContext }));

const FAST = { keyWait: 0, decisionWait: 0 };
const HANDLING = { ...DEFAULT_CONFIG.handling, sdf: 41 };

const practice = (category: Category): PracticeSession => {
	const session = initialPractice(RELIABLE_TSD_BUILD, new Game(HANDLING));

	dealPractice(session, RELIABLE_TSD_BUILD, HANDLING, category);
	session.game.resume();

	return session;
};

const comesBefore = (order: ReadonlyArray<Piece>, first: Piece, second: Piece): boolean =>
	order.indexOf(first) < order.indexOf(second);

const meetsHardDropRule = (order: ReadonlyArray<Piece>): boolean =>
	comesBefore(order, Mino.J, Mino.Z) && (comesBefore(order, Mino.I, Mino.S) || comesBefore(order, Mino.L, Mino.S));

const reasonsFor = (order: ReadonlyArray<Piece>): Array<string> =>
	(plan(RELIABLE_TSD_BUILD, startState(order)) ?? []).map((decision) => glyphText(decision.reason));

describe("Reliable TSD", () => {
	it("loads every slide and builds every planned order into its positions", () => {
		expect([...slideProblems(RELIABLE_TSD_SLIDES), ...buildProblems(RELIABLE_TSD_BUILD)]).toEqual([]);
	});

	it("finishes every buildable order with a T-spin double worth 4 attack", () => {
		const { "no-hold": noHold, hold } = ordersByCategory(RELIABLE_TSD_BUILD);
		const misses = [...noHold, ...hold].filter((order) => {
			const spin = playPlan(RELIABLE_TSD_BUILD, order).find(({ placement }) => placement.mino === Mino.T);

			return spin?.lines !== 2 || spin.spin !== "normal" || spin.attack !== 4;
		});

		expect(misses).toEqual([]);
	});

	it("builds 2,744 of the 5,040 first-bag orders, swng's 54.44% cover with hold", () => {
		const { "no-hold": noHold, hold, impossible } = ordersByCategory(RELIABLE_TSD_BUILD);

		expect([noHold.length, hold.length, impossible.length]).toEqual([240, 2504, 2296]);
		expect(((noHold.length + hold.length) / 5040) * 100).toBeCloseTo(54.44, 2);
	});

	it("builds every order meeting Hard Drop's rule, which holds only the T", () => {
		const { "no-hold": noHold, hold, impossible } = ordersByCategory(RELIABLE_TSD_BUILD);
		const all = [...noHold, ...hold, ...impossible];
		const ruled = all.filter(meetsHardDropRule);

		expect(ruled).toHaveLength(1680);
		expect(ruled.filter((order) => categorize(RELIABLE_TSD_BUILD, order) === "impossible")).toEqual([]);
		expect(noHold).toEqual(ruled.filter((order) => order.at(-1) === Mino.T));
	});

	it("slides or spins a late I and a late L under the pieces above them", () => {
		expect(reasonsFor([Mino.L, Mino.I, Mino.O, Mino.S, Mino.J, Mino.Z, Mino.T])).toContain(
			"Slide the I in from the right wall, under the L.",
		);
		expect(reasonsFor([Mino.L, Mino.J, Mino.I, Mino.O, Mino.S, Mino.Z, Mino.T])).toContain(
			"Drop the I upright into the slot, then spin it counterclockwise under the L.",
		);
		expect(reasonsFor([Mino.I, Mino.S, Mino.L, Mino.O, Mino.J, Mino.Z, Mino.T])).toContain(
			"Slide the L in from the left wall, under the S.",
		);
		expect(reasonsFor([Mino.O, Mino.I, Mino.S, Mino.L, Mino.J, Mino.Z, Mino.T])).toContain(
			"Stand the L on the I, then spin it clockwise under the S.",
		);
	});

	it("can't build the order on the possibility slide", () => {
		const queue = RELIABLE_TSD_SLIDES.find(({ title }) => title === "Is it possible?")?.queue ?? [];

		expect(categorize(RELIABLE_TSD_BUILD, queue)).toBe("impossible");
	});

	it("shows a practice mistake, retries from it and deals the next order on a clear", () => {
		const session = practice("hold");
		const first = session.state.current;

		if (first === "next-bag") throw new Error("A dealt order starts with a piece");

		session.game.input(dropSteps({ mino: first, orientation: "spawn", column: 4, row: 0 }));
		playRound(session);

		expect(session.status).toBe("mistake");
		expect(session.mistake?.kind).toBe("placement");

		retryMistake(session);
		session.game.input(planScript(plan(RELIABLE_TSD_BUILD, session.state) ?? [], FAST));
		playRound(session);

		expect(session.clears).toBe(1);
		expect(session.status).toBe("playing");
	});

	it("accepts every planned move when the S rests on the L before the I is down", () => {
		let state = startState([Mino.J, Mino.Z, Mino.L, Mino.S, Mino.O, Mino.T, Mino.I]);

		for (const decision of plan(RELIABLE_TSD_BUILD, state) ?? []) {
			const move =
				decision.kind === "place" ? { kind: "place" as const, placement: decision.position.placement } : decision;
			const verdict = judge(RELIABLE_TSD_BUILD, state, move);

			expect(verdict.ok).toBe(true);

			if (verdict.ok) state = verdict.next;
		}

		expect(isComplete(RELIABLE_TSD_BUILD, state)).toBe(true);
	});

	it("marks an impossible call right only when the order can't be built", () => {
		const impossible = practice("impossible");
		const possible = practice("no-hold");

		declareImpossible(impossible, RELIABLE_TSD_BUILD, HANDLING);
		declareImpossible(possible, RELIABLE_TSD_BUILD, HANDLING);

		expect(impossible.clears).toBe(1);
		expect(possible.mistake?.kind).toBe("possible");
	});
});
