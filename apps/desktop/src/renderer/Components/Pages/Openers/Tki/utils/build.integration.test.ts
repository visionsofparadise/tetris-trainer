import { DEFAULT_CONFIG, Game, Mino } from "@tetris-trainer/game";
import { describe, expect, it } from "vitest";
import { buildProblems, playPlan, playRound } from "../../utils/buildChecks";
import { planScript } from "../../utils/openerScript";
import { ordersByCategory, type Category } from "../../utils/orders";
import { plan } from "../../utils/planner";
import {
	declareImpossible,
	dealPractice,
	initialPractice,
	retryMistake,
	type PracticeSession,
} from "../../utils/practiceSession";
import { deckSlides } from "../../../Slides/utils/deckSlides";
import { slideProblems } from "../../utils/slideChecks";
import { TKI_BUILD } from "./build";
import { TkiLearn } from "../Learn";
import type { AppContext } from "../../../../../models/AppContext";
import { dropSteps } from "../../../../../logic/routes";

const FAST = { keyWait: 0, decisionWait: 0 };
const HANDLING = { ...DEFAULT_CONFIG.handling, sdf: 41 };

const practice = (category: Category): PracticeSession => {
	const session = initialPractice(TKI_BUILD, new Game(HANDLING));

	dealPractice(session, TKI_BUILD, HANDLING, category);
	session.game.resume();

	return session;
};

describe("TKI", () => {
	it("loads every slide and builds every planned order into its positions", async () => {
		expect([
			...slideProblems(deckSlides(await TkiLearn({ context: {} as AppContext }))),
			...buildProblems(TKI_BUILD),
		]).toEqual([]);
	});

	it("finishes every buildable order with a T-spin double worth 4 attack", () => {
		const { "no-hold": noHold, hold } = ordersByCategory(TKI_BUILD);
		const misses = [...noHold, ...hold].filter((order) => {
			const spin = playPlan(TKI_BUILD, order).find(({ placement }) => placement.mino === Mino.T);

			return spin?.lines !== 2 || spin.spin !== "normal" || spin.attack !== 4;
		});

		expect(misses).toEqual([]);
	});

	it("shows a practice mistake, retries from it and deals the next order on a clear", () => {
		const session = practice("hold");
		const first = session.state.current;

		if (first === "next-bag") throw new Error("A dealt order starts with a piece");

		session.game.input(dropSteps({ mino: first, orientation: "spawn", column: 4, row: 0 }));
		playRound(session);

		expect(session.status).toBe("mistake");
		expect(session.mistake?.kind).toBe("placement");
		expect(session.mistake?.best).not.toBeNull();
		expect(session.mistake?.placed).toHaveLength(4);

		retryMistake(session);
		session.game.input(planScript(plan(TKI_BUILD, session.state) ?? [], FAST));
		playRound(session);

		expect(session.clears).toBe(1);
		expect(session.status).toBe("playing");
	});

	it("retries a new order from its own empty board after a clear", () => {
		const session = practice("no-hold");
		session.game.input(planScript(plan(TKI_BUILD, session.state) ?? [], FAST));
		playRound(session);
		retryMistake(session);

		expect(session.clears).toBe(1);
		expect(session.game.board.flat().every((cell) => cell === null)).toBe(true);
	});

	it("marks an impossible call right only when the order can't be built", () => {
		const impossible = practice("impossible");
		const possible = practice("no-hold");

		declareImpossible(impossible, TKI_BUILD, HANDLING);
		declareImpossible(possible, TKI_BUILD, HANDLING);

		expect(impossible.clears).toBe(1);
		expect(possible.mistake?.kind).toBe("possible");
	});
});
