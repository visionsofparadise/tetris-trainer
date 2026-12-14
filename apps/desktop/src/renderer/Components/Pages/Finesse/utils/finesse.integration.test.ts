import { SlideDeck } from "../../Slides/Deck";
import { elementsOfType } from "../../utils/elements";
import { FinesseLearn } from "../Learn";
import { FinesseSlide } from "../Slide";
import type { AppContext } from "../../../../models/AppContext";
import {
	DEFAULT_CONFIG,
	Game,
	type GameKey,
	Mino,
	type PlaceEvent,
	placementCells,
	samePlacement,
	type ScriptStep,
} from "@tetris-trainer/game";
import { createMutableState } from "opshot";
import { afterEach, describe, expect, it, vi } from "vitest";
import { searchStateOf } from "../../../../logic/search/searchStateOf";
import { continueDrill } from "../../Drill/utils/drillRecovery";
import { createDrillSession, dealDrill, retryMistake } from "../../Drill/utils/drillSession";
import { playerOf } from "../../Drill/utils/player";
import {
	dealFinesse,
	finesseCallbacks,
	FINESSE_POLICY,
	judgeFinesse,
	loadFinesse,
	startFinesse,
	togglePiece,
	type FinesseState,
} from "./finesseDrill";
import { routeScript } from "./routeScript";
import { FINESSE_PIECES, FINESSE_TARGETS, pieceSetup, targetPlacement } from "./targets";
import { finesseWatch } from "./watch";
import type { DrillLock } from "../../Drill/models/DrillCallbacks";
import type { Player } from "../../Drill/models/Player";
import { DEMO_HANDLING } from "../../../../utils/demoHandling";
import { fewestPresses, shortestRoutes, type PieceTarget } from "../../../../logic/routes";
import { cellsKey } from "../../../../utils/cells";

const FINESSE_SLIDES = elementsOfType(await FinesseLearn({ context: {} as AppContext }), SlideDeck)
	.flatMap((deck) => elementsOfType(deck.props.children, FinesseSlide))
	.map(({ props }) => props);

const PLAYER = playerOf(DEFAULT_CONFIG);

const CALLBACKS = finesseCallbacks(PLAYER);

const NO_180: Player = { ...PLAYER, allow180: false };

const DAS_HOLD = DEFAULT_CONFIG.handling.das + 10 * DEFAULT_CONFIG.handling.arr + 2;

const FRAME_LIMIT = 600;

const at = (mino: PieceTarget["mino"], orientation: PieceTarget["orientation"], column: number): PieceTarget => ({
	mino,
	orientation,
	column,
});

const tapKey = (game: Game, key: GameKey): void => {
	game.press(key);
	game.step(2);
	game.release(key);
	game.step(2);
};

const pressKeys = (game: Game, steps: ReadonlyArray<ScriptStep>): void => {
	for (const step of steps) {
		if ("das" in step) {
			game.press(step.das);
			game.step(DAS_HOLD);
			game.release(step.das);
			game.step(2);
		} else if ("tap" in step) tapKey(game, step.tap);
	}
};

const playKeys = (game: Game, steps: ReadonlyArray<ScriptStep>): void => {
	pressKeys(game, steps);
	tapKey(game, "hardDrop");
};

const settle = (): Promise<void> => new Promise((resolve) => setTimeout(resolve, 0));

const lockOn = (game: Game, event: PlaceEvent): DrillLock => ({
	event,
	before: searchStateOf(game),
	after: searchStateOf(game),
});

const fresh = (): ReturnType<typeof startFinesse> => startFinesse(FINESSE_PIECES, SEED);

const dealtOn = (state: FinesseState): { game: Game; state: FinesseState } => {
	const game = new Game(PLAYER.handling);

	loadFinesse(game, state);

	return { game, state };
};

const judged = async (target: PieceTarget, play: (game: Game) => void) => {
	const state = { ...fresh(), target };
	const { game, state: dealt } = dealtOn(dealFinesse(state, "same"));
	const before = searchStateOf(game);
	let lock: DrillLock | null = null;

	game.on("place", (event) => (lock = { event, before, after: searchStateOf(game) }));
	play(game);

	if (lock === null) throw new Error("The piece never locked");

	return judgeFinesse(dealt, lock, PLAYER);
};

const kindOf = async (judging: ReturnType<typeof judged>): Promise<string> => {
	const judgement = await judging;

	return judgement.ok ? "pass" : judgement.mistake.kind;
};

const placeOn = (target: PieceTarget): PlaceEvent => {
	const placement = targetPlacement(target);

	return {
		placement,
		cells: placementCells(placement),
		lines: 0,
		spin: "none",
		combo: 0,
		b2b: 0,
		attack: 0,
		isPerfectClear: false,
		inputs: [],
	};
};

const SEED = 20261117;

const T_FLAT: PieceTarget = { mino: Mino.T, orientation: "spawn", column: 3 };

const placeBy = (game: Game, steps: ReadonlyArray<ScriptStep>): PlaceEvent => {
	let event: PlaceEvent | null = null;

	game.on("place", (placed) => (event = placed));
	game.input(steps);

	for (let frame = 0; frame < FRAME_LIMIT && event === null; frame++) game.step();

	if (event === null) throw new Error("The demo never locked");

	return event;
};

afterEach(() => {
	vi.restoreAllMocks();
});

describe("Finesse", () => {
	it("deals only the chosen pieces", () => {
		let state = startFinesse([Mino.O, Mino.I], SEED);

		for (let round = 0; round < 20; round++) {
			state = dealFinesse(state, "next");

			expect([Mino.O, Mino.I]).toContain(state.target.mino);
		}
	});

	it("toggles a piece in or out of the shuffle and keeps at least one", () => {
		expect(togglePiece(FINESSE_PIECES, Mino.T)).not.toContain(Mino.T);
		expect(togglePiece([Mino.O], Mino.T)).toEqual(
			FINESSE_PIECES.filter((mino) => mino === Mino.O || mino === Mino.T),
		);
		expect(togglePiece([Mino.O], Mino.O)).toEqual([Mino.O]);
		expect(startFinesse([], SEED).pieces).toEqual(FINESSE_PIECES);
	});

	it("re-deals the same target for the same round and draws a new one for the next", () => {
		const start = { ...fresh(), target: T_FLAT };
		const { game, state: again } = dealtOn(dealFinesse(start, "same"));
		const { ok, next } = judgeFinesse(again, lockOn(game, placeOn(T_FLAT)), PLAYER);
		const drawn = dealFinesse(next, "next");

		expect(again).toEqual(start);
		expect(ok).toBe(true);
		expect(next.combo).toBe(1);
		expect(drawn.seed).not.toBe(start.seed);
		expect(drawn.combo).toBe(1);
	});

	it("records a wrong spot", () => {
		const start = { ...fresh(), target: T_FLAT, combo: 4, best: 6 };
		const { game } = dealtOn(dealFinesse(start, "same"));
		const judgement = judgeFinesse(start, lockOn(game, placeOn({ ...T_FLAT, column: 4 })), PLAYER);

		expect(judgement).toMatchObject({
			ok: false,
			mistake: { kind: "wrong-spot", best: targetPlacement(T_FLAT) },
		});
		expect(judgement.next).toMatchObject({ combo: 0, best: 6 });
	});

	it("judges keys", async () => {
		const gapJ = at(Mino.J, "right", 1);

		expect(await kindOf(judged(gapJ, (game) => playKeys(game, [{ das: "moveLeft" }, { tap: "rotateCW" }])))).toBe(
			"pass",
		);
		expect(
			await kindOf(
				judged(gapJ, (game) => playKeys(game, [{ tap: "rotateCW" }, { das: "moveLeft" }, { tap: "moveRight" }])),
			),
		).toBe("rotated-before-das");
		expect(await kindOf(judged(at(Mino.S, "right", 3), (game) => playKeys(game, [{ tap: "rotateCCW" }])))).toBe(
			"pass",
		);
		expect(
			await kindOf(
				judged(at(Mino.T, "spawn", 1), (game) => playKeys(game, [{ das: "moveLeft" }, { tap: "moveRight" }])),
			),
		).toBe("pass");
		expect(
			await kindOf(
				judged(at(Mino.S, "right", 3), (game) => playKeys(game, [{ tap: "rotateCW" }, { tap: "moveLeft" }])),
			),
		).toBe("wrong-rotation");
		expect(await kindOf(judged(at(Mino.T, "spawn", 7), (game) => playKeys(game, [{ das: "moveRight" }])))).toBe(
			"pass",
		);
		expect(
			await kindOf(
				judged(at(Mino.T, "spawn", 7), (game) =>
					playKeys(game, [{ tap: "moveRight" }, { tap: "moveRight" }, { tap: "moveRight" }, { tap: "moveRight" }]),
				),
			),
		).toBe("tapped-across");
	});

	it("passes a turn pressed while the DAS is still held", async () => {
		const verdict = judged(at(Mino.T, "right", 0), (game) => {
			game.press("moveLeft");
			game.step(DAS_HOLD);
			tapKey(game, "rotateCW");
			tapKey(game, "hardDrop");
			game.release("moveLeft");
			game.step(2);
		});

		expect(await kindOf(verdict)).toBe("pass");
	});

	it("names a turn kicked off the floor after a soft drop", async () => {
		const kickedT = at(Mino.T, "right", 3);
		const softDropped = judged(kickedT, (game) => {
			game.press("softDrop");
			game.step(70);
			game.release("softDrop");
			game.step(2);
			playKeys(game, [{ tap: "rotateCW" }]);
		});
		expect(await kindOf(softDropped)).toBe("floor-kick");
	});

	it("names a minimal count that reaches its target only by a floor kick", async () => {
		const kicks: ReadonlyArray<[PieceTarget, ScriptStep]> = [
			[at(Mino.T, "right", 0), { das: "moveLeft" }],
			[at(Mino.J, "right", 0), { das: "moveLeft" }],
			[at(Mino.L, "right", 0), { das: "moveLeft" }],
			[at(Mino.I, "right", 3), { das: "moveLeft" }],
			[at(Mino.S, "right", 2), { tap: "moveLeft" }],
		];
		const kinds = await Promise.all(
			kicks.map(([target, shift]) =>
				kindOf(
					judged(target, (game) => {
						pressKeys(game, [shift]);
						game.press("softDrop");
						game.step(70);
						game.release("softDrop");
						game.step(2);

						playKeys(game, [{ tap: "rotateCW" }]);
					}),
				),
			),
		);

		expect(kinds).toEqual(["floor-kick", "floor-kick", "floor-kick", "floor-kick", "floor-kick"]);
	});

	it("names a DAS that stops short of the wall", async () => {
		const verdict = judged(at(Mino.T, "spawn", 1), (game) => {
			game.press("moveLeft");
			game.step(DEFAULT_CONFIG.handling.das);
			game.release("moveLeft");
			game.step(2);
			tapKey(game, "hardDrop");
		});

		expect(await kindOf(verdict)).toBe("partial-das");
	});

	it("restarts the same piece after a retry and draws a new one for the next piece", async () => {
		const session = createMutableState(createDrillSession(fresh(), new Game(DEFAULT_CONFIG.handling)));

		dealDrill(session, CALLBACKS, "same");

		const { target, seed } = session.state;
		const wrong: ReadonlyArray<ScriptStep> = target.column === 0 ? [{ das: "moveRight" }] : [{ das: "moveLeft" }];

		playKeys(session.game, wrong);
		await settle();
		retryMistake(session, CALLBACKS);
		dealDrill(session, CALLBACKS, "same");

		expect(session.state).toMatchObject({ target, seed });

		playKeys(session.game, wrong);
		await settle();
		continueDrill(session, CALLBACKS, FINESSE_POLICY);

		expect(session.state.seed).not.toBe(seed);
		expect(session.state.combo).toBe(0);
	});

	it("ends the round on a pass, growing the combo and the best", () => {
		const target = at(Mino.Z, "spawn", 3);
		const { game, state } = dealtOn(dealFinesse({ ...fresh(), target }, "same"));
		const lock = lockOn(game, placeOn(target));

		expect(judgeFinesse({ ...state, combo: 2, best: 9 }, lock, PLAYER)).toMatchObject({
			ok: true,
			isRoundOver: true,
			passed: null,
			next: { combo: 3, best: 9 },
		});
		expect(judgeFinesse({ ...state, combo: 9, best: 9 }, lock, PLAYER)).toMatchObject({
			next: { combo: 10, best: 10 },
		});
	});

	it("counts the clear and deals a new target after a pass", async () => {
		const session = createMutableState(createDrillSession(fresh(), new Game(DEFAULT_CONFIG.handling)));

		dealDrill(session, CALLBACKS, "same");

		const { game, state } = session;

		playKeys(game, shortestRoutes(state.target, PLAYER)[0] ?? []);
		await settle();

		expect(session.status).toBe("playing");
		expect(session.clears).toBe(1);
		expect(session.passed).toEqual([]);
		expect(session.state.seed).not.toBe(state.seed);
		expect(session.state.combo).toBe(1);
	});

	it("ends the round, passing nothing, when the judgement throws", () => {
		const failed = vi.spyOn(console, "error").mockImplementation(() => {});
		const state = fresh();

		expect(CALLBACKS.judge(state, {} as DrillLock)).toEqual({
			ok: true,
			next: state,
			isRoundOver: true,
			passed: null,
		});
		expect(failed).toHaveBeenCalledOnce();
	});

	it("resets the combo on a fault, keeps the best, and starts over on a stage reset", async () => {
		const session = createMutableState(createDrillSession(fresh(), new Game(DEFAULT_CONFIG.handling)));

		dealDrill(session, CALLBACKS, "same");
		playKeys(session.game, shortestRoutes(session.state.target, PLAYER)[0] ?? []);
		await settle();

		expect(session.state).toMatchObject({ combo: 1, best: 1 });

		const wrong = shortestRoutes(session.state.target, PLAYER)[0]?.length === 0 ? [{ das: "moveLeft" as const }] : [];

		playKeys(session.game, wrong);
		await settle();

		expect(session.status).toBe("mistake");
		expect(session.state).toMatchObject({ combo: 0, best: 1 });

		continueDrill(session, CALLBACKS, FINESSE_POLICY);

		expect(session.status).toBe("playing");
		expect(FINESSE_POLICY.reset({ ...session.state, pieces: [Mino.T] })).toMatchObject({
			pieces: [Mino.T],
			combo: 0,
			best: 0,
		});
	});

	it("plays a Watch round onto its target and narrates the rules it shows by slide title", async () => {
		const gapJ = FINESSE_TARGETS.findIndex(
			({ mino, orientation, column }) => mino === Mino.J && orientation === "right" && column === 1,
		);

		vi.spyOn(Math, "random").mockReturnValue((gapJ + 0.5) / FINESSE_TARGETS.length);

		const { round, load, play } = finesseWatch(PLAYER);
		const game = new Game(DEMO_HANDLING);

		load(game);
		const { steps, line } = await play(searchStateOf(game), new AbortController().signal);
		const event = placeBy(game, steps);

		expect(line).toBeNull();

		expect(cellsKey(event.cells)).toBe(cellsKey(placementCells(targetPlacement(at(Mino.J, "right", 1)))));
		expect(round.narration).toEqual(["DAS to the wall", "The gap rule", "Rotate toward travel"]);
	});

	it("plays every slide's demo onto its target, with and without a 180 key", () => {
		const misses = [PLAYER, NO_180].flatMap((player) =>
			FINESSE_SLIDES.flatMap((slide) =>
				slide.demos.flatMap(({ target, route }) => {
					const game = new Game(DEMO_HANDLING);

					game.setGravity(0);
					game.load(pieceSetup(target.mino));

					const steps = routeScript(route === "minimal" ? (shortestRoutes(target, player)[0] ?? []) : route);
					const event = placeBy(game, steps);

					return samePlacement(event.placement, targetPlacement(target)) ? [] : [`${slide.title} ${target.mino}`];
				}),
			),
		);

		expect(misses).toEqual([]);
		expect(FINESSE_SLIDES).toHaveLength(9);
		expect(FINESSE_SLIDES[0]?.demos.map(({ target }) => fewestPresses(target, PLAYER))).toEqual([0, 1, 2, 3]);
	});
});
