import {
	cellsKey,
	DEFAULT_CONFIG,
	DEMO_HANDLING,
	finesseRoutes,
	Game,
	minimalPresses,
	Mino,
	placementCells,
	samePlacement,
	type GameKey,
	type PieceTarget,
	type PlaceEvent,
	type ScriptStep,
} from "@tetris-trainer/game";
import { createMutableState } from "opshot";
import { afterEach, describe, expect, it, vi } from "vitest";
import { searchStateOf } from "../../../utils/searchStateOf";
import { continueDrill } from "../../utils/drillRecovery";
import { createDrillSession, dealDrill, retryMistake } from "../../utils/drillSession";
import { playerOf } from "../../utils/player";
import { dealFinesse, finesseCallbacks, FINESSE_POLICY, judgeFinesse, startFinesse } from "./finesseDrill";
import { routeScript } from "./routeScript";
import { FINESSE_SLIDES } from "./slides";
import { FINESSE_TARGETS, pieceSetup, targetPlacement } from "./targets";
import { finesseWatch } from "./watch";
import type { DrillLock } from "../../models/DrillCallbacks";
import type { Player } from "../../models/Player";
import type { FinesseStageId } from "./stages";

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

const judged = async (stage: FinesseStageId, target: PieceTarget, play: (game: Game) => void) => {
	const state = { ...startFinesse(stage, SEED), target };
	const { game, state: dealt } = dealFinesse(state, PLAYER, "same");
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

const lowestRow = (game: Game): number => Math.min(...game.falling.blocks.map(([, y]) => y));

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
	it("deals only the newest unlocked piece in a per-piece stage", () => {
		const unlocked = {
			...startFinesse("cells", SEED),
			results: Array.from({ length: 20 }, () => ({ mino: Mino.O as const, ok: true })),
		};

		expect(dealFinesse(unlocked, PLAYER, "next").state.target.mino).toBe(Mino.I);
	});

	it("re-deals the same target for the same round and draws a new one for the next", () => {
		const start = { ...startFinesse("mixed", SEED), target: T_FLAT };
		const { game, state: again } = dealFinesse(start, PLAYER, "same");
		const { ok, next } = judgeFinesse(again, lockOn(game, placeOn(T_FLAT)), PLAYER);
		const drawn = dealFinesse(next, PLAYER, "next").state;

		expect(again).toEqual(start);
		expect(ok).toBe(true);
		expect(next.results).toEqual([{ mino: Mino.T, ok: true }]);
		expect(drawn.seed).not.toBe(start.seed);
		expect(drawn.results).toEqual(next.results);
	});

	it("records a wrong spot", () => {
		const start = { ...startFinesse("cells", SEED), target: T_FLAT };
		const { game } = dealFinesse(start, PLAYER, "same");
		const judgement = judgeFinesse(start, lockOn(game, placeOn({ ...T_FLAT, column: 4 })), PLAYER);

		expect(judgement).toMatchObject({
			ok: false,
			mistake: { kind: "wrong-spot", best: targetPlacement(T_FLAT) },
		});
		expect(judgement.next.results).toEqual([{ mino: Mino.T, ok: false }]);
	});

	it("drops the piece by gravity only in the gravity stage", () => {
		const fallen = (stage: FinesseStageId): boolean => {
			const { game } = dealFinesse({ ...startFinesse(stage, SEED), target: T_FLAT }, PLAYER, "same");
			const spawned = lowestRow(game);

			game.step(60);

			return lowestRow(game) < spawned;
		};

		expect(fallen("gravity")).toBe(true);
		expect(fallen("mixed")).toBe(false);
	});

	it("judges spots only in the first stage", async () => {
		expect(
			await kindOf(judged("cells", at(Mino.T, "spawn", 0), (game) => playKeys(game, [{ das: "moveLeft" }]))),
		).toBe("pass");
		expect(
			await kindOf(
				judged("cells", at(Mino.T, "spawn", 0), (game) =>
					playKeys(game, [{ tap: "moveLeft" }, { tap: "moveLeft" }, { tap: "moveLeft" }]),
				),
			),
		).toBe("pass");
		expect(
			await kindOf(judged("cells", at(Mino.T, "spawn", 0), (game) => playKeys(game, [{ tap: "moveLeft" }]))),
		).toBe("wrong-spot");
	});

	it("judges keys from the second stage on, at 0G and at gravity", async () => {
		const gapJ = at(Mino.J, "right", 1);

		expect(
			await kindOf(judged("keys", gapJ, (game) => playKeys(game, [{ das: "moveLeft" }, { tap: "rotateCW" }]))),
		).toBe("pass");
		expect(
			await kindOf(
				judged("keys", gapJ, (game) =>
					playKeys(game, [{ tap: "rotateCW" }, { das: "moveLeft" }, { tap: "moveRight" }]),
				),
			),
		).toBe("rotated-before-das");
		expect(
			await kindOf(judged("mixed", at(Mino.S, "right", 3), (game) => playKeys(game, [{ tap: "rotateCCW" }]))),
		).toBe("pass");
		expect(
			await kindOf(
				judged("mixed", at(Mino.T, "spawn", 1), (game) =>
					playKeys(game, [{ das: "moveLeft" }, { tap: "moveRight" }]),
				),
			),
		).toBe("pass");
		expect(
			await kindOf(
				judged("mixed", at(Mino.S, "right", 3), (game) =>
					playKeys(game, [{ tap: "rotateCW" }, { tap: "moveLeft" }]),
				),
			),
		).toBe("wrong-rotation");
		expect(
			await kindOf(judged("gravity", at(Mino.T, "spawn", 7), (game) => playKeys(game, [{ das: "moveRight" }]))),
		).toBe("pass");
		expect(
			await kindOf(
				judged("gravity", at(Mino.T, "spawn", 7), (game) =>
					playKeys(game, [{ tap: "moveRight" }, { tap: "moveRight" }, { tap: "moveRight" }, { tap: "moveRight" }]),
				),
			),
		).toBe("tapped-across");
	});

	it("passes a turn pressed while the DAS is still held", async () => {
		const verdict = judged("keys", at(Mino.T, "right", 0), (game) => {
			game.press("moveLeft");
			game.step(DAS_HOLD);
			tapKey(game, "rotateCW");
			tapKey(game, "hardDrop");
			game.release("moveLeft");
			game.step(2);
		});

		expect(await kindOf(verdict)).toBe("pass");
	});

	it("names a turn kicked off the floor after a soft drop or a fall", async () => {
		const kickedT = at(Mino.T, "right", 3);
		const softDropped = judged("keys", kickedT, (game) => {
			game.press("softDrop");
			game.step(70);
			game.release("softDrop");
			game.step(2);
			playKeys(game, [{ tap: "rotateCW" }]);
		});
		const fallen = judged("gravity", kickedT, (game) => {
			while (lowestRow(game) > 0) game.step();

			playKeys(game, [{ tap: "rotateCW" }]);
		});

		expect(await kindOf(softDropped)).toBe("floor-kick");
		expect(await kindOf(fallen)).toBe("floor-kick");
	});

	it("names a minimal count that reaches its target only by a floor kick in Gravity", async () => {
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
					judged("gravity", target, (game) => {
						pressKeys(game, [shift]);

						while (lowestRow(game) > 0) game.step();

						playKeys(game, [{ tap: "rotateCW" }]);
					}),
				),
			),
		);

		expect(kinds).toEqual(["floor-kick", "floor-kick", "floor-kick", "floor-kick", "floor-kick"]);
	});

	it("names a DAS that stops short of the wall", async () => {
		const verdict = judged("keys", at(Mino.T, "spawn", 1), (game) => {
			game.press("moveLeft");
			game.step(DEFAULT_CONFIG.handling.das);
			game.release("moveLeft");
			game.step(2);
			tapKey(game, "hardDrop");
		});

		expect(await kindOf(verdict)).toBe("partial-das");
	});

	it("restarts the same piece after a retry and draws a new one for the next piece", async () => {
		const session = createMutableState(createDrillSession(startFinesse("mixed", SEED)));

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
		expect(session.state.results).toEqual([
			{ mino: target.mino, ok: false },
			{ mino: target.mino, ok: false },
		]);
	});

	it("ends the round on a pass, naming the stage only on the pass that completes it", () => {
		const target = at(Mino.Z, "spawn", 3);
		const { game, state } = dealFinesse({ ...startFinesse("cells", SEED), target }, PLAYER, "same");
		const lock = lockOn(game, placeOn(target));
		const streak = (length: number): typeof state => ({
			...state,
			results: Array.from({ length }, () => ({ mino: target.mino, ok: true })),
		});

		expect(judgeFinesse(streak(18), lock, PLAYER)).toMatchObject({ ok: true, isRoundOver: true, passed: null });
		expect(judgeFinesse(streak(19), lock, PLAYER)).toMatchObject({ ok: true, isRoundOver: true, passed: "cells" });
	});

	it("counts the clear and deals a new target after a pass", async () => {
		const session = createMutableState(createDrillSession(startFinesse("mixed", SEED)));

		dealDrill(session, CALLBACKS, "same");

		const { game, state } = session;

		playKeys(game, finesseRoutes(state.target, PLAYER)[0] ?? []);
		await settle();

		expect(session.status).toBe("playing");
		expect(session.clears).toBe(1);
		expect(session.passed).toEqual([]);
		expect(session.game).not.toBe(game);
		expect(session.state.seed).not.toBe(state.seed);
		expect(session.state.results).toEqual([{ mino: state.target.mino, ok: true }]);
	});

	it("ends the round, passing nothing, when the judgement throws", () => {
		const failed = vi.spyOn(console, "error").mockImplementation(() => {});
		const state = startFinesse("keys", SEED);

		expect(CALLBACKS.judge(state, {} as DrillLock)).toEqual({
			ok: true,
			next: state,
			isRoundOver: true,
			passed: null,
		});
		expect(failed).toHaveBeenCalledOnce();
	});

	it("restarts the reset run on a fault", async () => {
		const session = createMutableState(createDrillSession(startFinesse("reset", SEED)));

		dealDrill(session, CALLBACKS, "same");

		const minimal = finesseRoutes(session.state.target, PLAYER)[0] ?? [];

		playKeys(session.game, minimal);
		await settle();

		expect(session.state.results).toEqual([{ mino: expect.any(String), ok: true }]);
		expect(session.status).toBe("playing");

		const wrong = finesseRoutes(session.state.target, PLAYER)[0]?.length === 0 ? [{ das: "moveLeft" as const }] : [];

		playKeys(session.game, wrong);
		await settle();

		expect(session.status).toBe("mistake");
		expect(session.state.results.at(-1)?.ok).toBe(false);

		continueDrill(session, CALLBACKS, FINESSE_POLICY);

		expect(session.status).toBe("playing");
		expect(session.state.results).toEqual([]);
	});

	it("plays a Watch round onto its target and narrates the rules it shows by slide title", async () => {
		const gapJ = FINESSE_TARGETS.findIndex(
			({ mino, orientation, column }) => mino === Mino.J && orientation === "right" && column === 1,
		);

		vi.spyOn(Math, "random").mockReturnValue((gapJ + 0.5) / FINESSE_TARGETS.length);

		const { round, game, play } = finesseWatch(PLAYER);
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

					const steps = routeScript(route === "minimal" ? (finesseRoutes(target, player)[0] ?? []) : route);
					const event = placeBy(game, steps);

					return samePlacement(event.placement, targetPlacement(target)) ? [] : [`${slide.title} ${target.mino}`];
				}),
			),
		);

		expect(misses).toEqual([]);
		expect(FINESSE_SLIDES).toHaveLength(9);
		expect(FINESSE_SLIDES[0]?.demos.map(({ target }) => minimalPresses(target, PLAYER))).toEqual([0, 1, 2, 3]);
	});
});
