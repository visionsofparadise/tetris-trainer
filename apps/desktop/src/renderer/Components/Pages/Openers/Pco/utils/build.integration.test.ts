import { deckSlides } from "../../../Slides/utils/deckSlides";
import { PcoLearn } from "../Learn";
import type { AppContext } from "../../../../../models/AppContext";
import { glyphText } from "../../../../Board/Pieces/utils/glyphText";
import { BAG, DEFAULT_CONFIG, Game, Mino, type Piece, placementCells } from "@tetris-trainer/game";
import { describe, expect, it } from "vitest";
import { searchStateOf } from "../../../../../logic/search/searchStateOf";
import { buildProblems, playRound, playUntilPaused } from "../../utils/buildChecks";
import { FINISH_ROWS, finishRoute, finishSearch, holdMistake, lockMistake } from "../../utils/finish";
import { loadOrder, planScript } from "../../utils/openerScript";
import { ordersByCategory, type Category } from "../../utils/orders";
import { plan, startState } from "../../utils/planner";
import {
	declareImpossible,
	dealPractice,
	initialPractice,
	retryMistake,
	type PracticeSession,
} from "../../utils/practiceSession";
import { loadSlide } from "../../../Slides/utils/loadSlide";
import { slideProblems } from "../../utils/slideChecks";
import { dealWatch, initialWatch } from "../../utils/watchSession";
import { PCO_BUILD } from "./build";
import { DEMO_HANDLING } from "../../../../../utils/demoHandling";
import { dropSteps } from "../../../../../logic/routes";
import { lockCells, simBoardOf } from "../../../../../logic/search/sim/simBoard";

const PCO_SLIDES = deckSlides(await PcoLearn({ context: {} as AppContext }));

const { L, I, Z, S, O, J, T } = Mino;

const FAST = { keyWait: 0, decisionWait: 0 };
const HANDLING = { ...DEFAULT_CONFIG.handling, sdf: 41 };

const practice = (category: Category): PracticeSession => {
	const session = initialPractice(PCO_BUILD, new Game(HANDLING));

	dealPractice(session, PCO_BUILD, HANDLING, category);
	session.game.resume();

	return session;
};

const placesI = (order: ReadonlyArray<Piece>): boolean =>
	(plan(PCO_BUILD, startState(order)) ?? []).some(
		(decision) => decision.kind === "place" && decision.position.placement.mino === I,
	);

const FRAME_LIMIT = 20_000;

const permutationsOf4 = (): Array<Array<Piece>> => {
	const pick = (left: ReadonlyArray<Piece>, size: number): Array<Array<Piece>> =>
		size === 0
			? [[]]
			: left.flatMap((piece) =>
					pick(
						left.filter((other) => other !== piece),
						size - 1,
					).map((rest) => [piece, ...rest]),
				);

	return pick(BAG, 4);
};

const BAG_REST = (prefix: ReadonlyArray<Piece>): Array<Piece> => BAG.filter((piece) => !prefix.includes(piece));

const stepUntil = (session: PracticeSession, done: () => boolean): void => {
	const { game, clears } = session;

	for (let frame = 0; frame < FRAME_LIMIT && !done() && session.clears === clears; frame++) game.step();
};

const buildShape = (session: PracticeSession): void => {
	session.game.input(planScript(plan(PCO_BUILD, session.state) ?? [], FAST));
	stepUntil(session, () => session.phase === "finish" || session.status === "mistake");
};

const playFinishPiece = (session: PracticeSession): void => {
	const [step] = finishRoute(searchStateOf(session.game), HANDLING, FINISH_ROWS - session.game.stats.lines) ?? [];

	if (!step) throw new Error("No perfect clear is left");

	const locks = session.locks;

	session.game.input([...(step.kind === "hold" ? [{ tap: "hold" as const }] : []), ...step.move.keys]);
	stepUntil(session, () => session.locks > locks || session.status === "mistake");
};

const cellKeys = (cells: ReadonlyArray<readonly [number, number]>): Array<string> =>
	cells.map(([x, y]) => `${x},${y}`).sort();

describe("PCO", () => {
	it("loads every slide and builds every planned order into its positions", () => {
		expect([...slideProblems(PCO_SLIDES), ...buildProblems(PCO_BUILD)]).toEqual([]);
	});

	it("splits the 5,040 first-bag orders into 2,520 buildable, 1,064 of them with the I kept in hold", () => {
		const { "no-hold": noHold, hold, impossible } = ordersByCategory(PCO_BUILD);
		const buildable = [...noHold, ...hold];

		expect({
			noHold: noHold.length,
			hold: hold.length,
			impossible: impossible.length,
			kept: buildable.filter((order) => !placesI(order)).length,
		}).toEqual({ noHold: 60, hold: 2460, impossible: 2520, kept: 1064 });
	});

	it("finishes with the rectangle and trapezoid on the board and the I in hold", () => {
		const order: Array<Piece> = [Z, I, T, J, O, L, S];
		const decisions = plan(PCO_BUILD, startState(order)) ?? [];
		const game = loadOrder(new Game(DEMO_HANDLING), order);
		let places = 0;

		game.on("place", () => {
			places++;

			if (places === 6) game.pause();
		});
		game.input(planScript(decisions, FAST));
		playUntilPaused(game);

		const shape = PCO_BUILD.positions.filter(({ placement }) => placement.mino !== I);
		const filled = game.board.flatMap((row, y) =>
			row.flatMap((cell, x): Array<[number, number]> => (cell === null ? [] : [[x, y]])),
		);

		expect(game.held).toBe(I);
		expect(cellKeys(filled)).toEqual(cellKeys(shape.flatMap(({ placement }) => placementCells(placement))));
	});

	it("shows a practice mistake, retries from it and deals the next order on a clear", () => {
		const session = practice("hold");
		const first = session.state.current;

		if (first === "next-bag") throw new Error("A dealt order starts with a piece");

		session.game.input(dropSteps({ mino: first, orientation: "spawn", column: 4, row: 0 }));
		playRound(session);

		expect(session.status).toBe("mistake");
		expect(session.mistake?.best).not.toBeNull();

		retryMistake(session);
		buildShape(session);

		expect(session.phase).toBe("finish");

		const { game, clears } = session;
		let perfectClears = 0;

		game.on("place", ({ isPerfectClear }) => {
			if (isPerfectClear) perfectClears++;
		});

		while (session.clears === clears && session.status === "playing") playFinishPiece(session);

		expect({ perfectClears, clears: session.clears, status: session.status }).toEqual({
			perfectClears: 1,
			clears: 1,
			status: "playing",
		});
	});

	it("names a second-bag move that leaves no fill and retries from it", () => {
		const session = practice("hold");

		buildShape(session);

		const locks = session.locks;
		const { current } = searchStateOf(session.game);

		session.game.input(dropSteps({ mino: current, orientation: "spawn", column: 0, row: 4 }));
		stepUntil(session, () => session.locks > locks);

		expect(["placement", "hold"]).toContain(session.mistake?.kind);
		expect(session.mistake?.best?.kind).toBe("place");

		retryMistake(session);

		expect({ phase: session.phase, locks: session.locks, status: session.status }).toEqual({
			phase: "finish",
			locks,
			status: "playing",
		});
	});

	it("keeps a perfect clear open with the I where each home slide puts it", () => {
		const homes = PCO_SLIDES.filter(({ title }) => glyphText(title).endsWith(" I"));

		expect(homes.map(({ title }) => glyphText(title))).toEqual(["Upright I", "First-row I", "Third-row I"]);

		for (const slide of homes) {
			const [home] = slide.marks;
			const [first, second, ...rest] = slide.queue ?? [];

			if (!home || !first || !second) throw new Error(`${slide.title} needs a home and a queue`);

			const board = lockCells(
				simBoardOf(loadSlide(new Game(DEMO_HANDLING), slide).board),
				placementCells(home),
				"none",
			).board;
			const state = { board, current: second, hold: first, holdEnabled: true, holdLocked: false, queue: rest };

			expect({ slide: slide.title, kind: finishSearch(state, DEMO_HANDLING).kind }).toEqual({
				slide: slide.title,
				kind: "reached",
			});
		}
	});

	it("names a hold mistake for a hold that breaks every fill and for a fill that needed one", () => {
		const shape = simBoardOf(
			loadSlide(new Game(DEMO_HANDLING), PCO_SLIDES.find(({ title }) => title === "The gap") ?? PCO_SLIDES[0]!)
				.board,
		);
		const searches = permutationsOf4().map((prefix) => {
			const [current, ...queue] = [...prefix, ...BAG_REST(prefix)];

			return finishSearch(
				{
					board: shape,
					current: current ?? I,
					hold: I,
					holdEnabled: true,
					holdLocked: false,
					queue: queue.slice(0, 5),
				},
				DEMO_HANDLING,
			);
		});
		const placeOnly = searches.find(
			(search) => search.kind === "reached" && search.firstSteps.every(({ kind }) => kind === "place"),
		);
		const holdOnly = searches.find(
			(search) => search.kind === "reached" && search.firstSteps.every(({ kind }) => kind === "hold"),
		);

		expect(holdMistake(placeOnly ?? null)).toMatchObject({ kind: "hold", best: { kind: "place" } });
		expect(lockMistake(holdOnly ?? null)).toMatchObject({ kind: "hold", best: { kind: "place" } });
		expect(lockMistake(placeOnly ?? null).kind).toBe("placement");
	});

	it("deals next bags with no fill among impossible rounds, judged like an impossible order", () => {
		const unfillable = (): PracticeSession => {
			for (;;) {
				const session = practice("impossible");

				if (!session.isFillable && plan(PCO_BUILD, startState(session.order))) return session;
			}
		};
		const called = unfillable();
		const missed = unfillable();

		declareImpossible(called, PCO_BUILD, HANDLING);
		buildShape(missed);

		const locks = missed.locks;

		missed.game.input([{ tap: "hardDrop" }]);
		stepUntil(missed, () => missed.locks > locks || missed.status === "mistake");

		expect({ called: called.clears, missed: missed.mistake?.kind }).toEqual({ called: 1, missed: "impossible" });
	});

	it("builds the shape and stops with a banner when a Watch round's next bag has no fill", () => {
		const watch = initialWatch(PCO_BUILD, new Game(DEMO_HANDLING));

		watch.filter = "mixed";

		do dealWatch(watch, PCO_BUILD);
		while (watch.isFillable || watch.category === "impossible");

		const { game, round } = watch;
		let perfectClears = 0;

		game.on("place", ({ isPerfectClear }) => {
			if (isPerfectClear) perfectClears++;
		});
		game.resume();

		for (let frame = 0; frame < FRAME_LIMIT && !watch.isDone; frame++) game.step();

		expect({ isDone: watch.isDone, played: watch.index, perfectClears, round: watch.round }).toEqual({
			isDone: true,
			played: watch.decisions.length,
			perfectClears: 0,
			round,
		});
	});

	it("plays every Watch round through the next bag to a perfect clear", () => {
		const watch = initialWatch(PCO_BUILD, new Game(DEMO_HANDLING));

		for (let round = 0; round < 24; round++) {
			watch.filter = round % 2 === 0 ? "no-hold" : "with-hold";
			dealWatch(watch, PCO_BUILD);

			const { game, round: dealt } = watch;
			let perfectClears = 0;

			const off = game.on("place", ({ isPerfectClear }) => {
				if (isPerfectClear) perfectClears++;
			});

			game.resume();

			for (let frame = 0; frame < FRAME_LIMIT && watch.round === dealt; frame++) game.step();

			off();

			expect({ round, order: watch.order.join(""), perfectClears }).toEqual({
				round,
				order: watch.order.join(""),
				perfectClears: 1,
			});
		}
	});

	it("marks an impossible call right only when the order can't be built", () => {
		const impossible = practice("impossible");
		const possible = practice("no-hold");

		declareImpossible(impossible, PCO_BUILD, HANDLING);
		declareImpossible(possible, PCO_BUILD, HANDLING);

		expect(impossible.clears).toBe(1);
		expect(possible.mistake?.kind).toBe("possible");
	});
});
