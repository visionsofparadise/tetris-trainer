import { deckSlides } from "../../../Slides/utils/deckSlides";
import { TkiMirroredLearn } from "../Learn";
import type { AppContext } from "../../../../../models/AppContext";
import { DEFAULT_CONFIG, Game, Mino, type Piece } from "@tetris-trainer/game";
import { describe, expect, it } from "vitest";
import { buildProblems, playPlan, playRound } from "../../utils/buildChecks";
import { planScript } from "../../utils/openerScript";
import { categorize, ordersByCategory, type Category } from "../../utils/orders";
import { plan, startState } from "../../utils/planner";
import {
	declareImpossible,
	dealPractice,
	initialPractice,
	retryMistake,
	type PracticeSession,
} from "../../utils/practiceSession";
import { TKI_BUILD } from "../../Tki/utils/build";
import { slideProblems } from "../../utils/slideChecks";
import { TKI_MIRRORED_BUILD } from "./build";
import type { Build } from "../../models/Build";
import { dropSteps } from "../../../../../logic/routes";

const TKI_MIRRORED_SLIDES = deckSlides(await TkiMirroredLearn({ context: {} as AppContext }));

const { L, I, Z, S, J, T } = Mino;
const FAST = { keyWait: 0, decisionWait: 0 };
const HANDLING = { ...DEFAULT_CONFIG.handling, sdf: 41 };
const MIRRORED_PIECE: Partial<Record<Piece, Piece>> = { [J]: L, [L]: J, [S]: Z, [Z]: S };

const mirrorOrder = (order: ReadonlyArray<Piece>): Array<Piece> => order.map((piece) => MIRRORED_PIECE[piece] ?? piece);

const before = (order: ReadonlyArray<Piece>, first: Piece, second: Piece): boolean =>
	order.indexOf(first) < order.indexOf(second);

const hardDropOnly: Build = {
	...TKI_MIRRORED_BUILD,
	optional: [],
	positions: TKI_MIRRORED_BUILD.positions.flatMap((position) => {
		const { mino, orientation } = position.placement;

		if (mino === I) return [{ ...position, before: [Z] }];

		return mino === L && orientation !== "reverse" ? [] : [position];
	}),
};

const buildsHoldingOnlyT = (order: ReadonlyArray<Piece>): boolean =>
	plan(hardDropOnly, startState([...order.filter((piece) => piece !== T), T]), false) !== null;

const practice = (category: Category): PracticeSession => {
	const session = initialPractice(TKI_MIRRORED_BUILD, new Game(HANDLING));

	dealPractice(session, TKI_MIRRORED_BUILD, HANDLING, category);
	session.game.resume();

	return session;
};

describe("TKI mirrored", () => {
	it("loads every slide and builds every planned order into its positions", () => {
		expect([...slideProblems(TKI_MIRRORED_SLIDES), ...buildProblems(TKI_MIRRORED_BUILD)]).toEqual([]);
	});

	it("finishes every buildable order with a T-spin double worth 4 attack", () => {
		const { "no-hold": noHold, hold } = ordersByCategory(TKI_MIRRORED_BUILD);
		const misses = [...noHold, ...hold].filter((order) => {
			const spin = playPlan(TKI_MIRRORED_BUILD, order).find(({ placement }) => placement.mino === T);

			return spin?.lines !== 2 || spin.spin !== "normal" || spin.attack !== 4;
		});

		expect(misses).toEqual([]);
	});

	it("puts every order in the category of its mirror image under TKI-3", () => {
		const { "no-hold": noHold, hold, impossible } = ordersByCategory(TKI_BUILD);
		const mismatches = [...noHold, ...hold, ...impossible].filter(
			(order) => categorize(TKI_MIRRORED_BUILD, mirrorOrder(order)) !== categorize(TKI_BUILD, order),
		);

		expect(mismatches).toEqual([]);
	});

	it("builds with hard drops and a held T exactly when the I comes before the Z and the I before the S before the L", () => {
		const { "no-hold": noHold, hold, impossible } = ordersByCategory(TKI_MIRRORED_BUILD);
		const disagreements = [...noHold, ...hold, ...impossible].filter(
			(order) => buildsHoldingOnlyT(order) !== (before(order, I, Z) && before(order, I, S) && before(order, S, L)),
		);

		expect(disagreements).toEqual([]);
	});

	it("can build every order the hard-drop rule allows", () => {
		const { impossible } = ordersByCategory(TKI_MIRRORED_BUILD);

		expect(impossible.filter(buildsHoldingOnlyT)).toEqual([]);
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
		session.game.input(planScript(plan(TKI_MIRRORED_BUILD, session.state) ?? [], FAST));
		playRound(session);

		expect(session.clears).toBe(1);
		expect(session.status).toBe("playing");
	});

	it("marks an impossible call right only when the order can't be built", () => {
		const impossible = practice("impossible");
		const possible = practice("no-hold");

		declareImpossible(impossible, TKI_MIRRORED_BUILD, HANDLING);
		declareImpossible(possible, TKI_MIRRORED_BUILD, HANDLING);

		expect(impossible.clears).toBe(1);
		expect(possible.mistake?.kind).toBe("possible");
	});
});
