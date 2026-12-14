import { DEFAULT_CONFIG, Game, type PlaceEvent, type ScriptStep } from "@tetris-trainer/game";
import { DEMO_HANDLING } from "../../../../utils/demoHandling";
import { createMutableState } from "opshot";
import { describe, expect, it, vi } from "vitest";
import { retryDrill } from "../../Drill/utils/drillRecovery";
import { createDrillSession, dealDrill, type DrillSession } from "../../Drill/utils/drillSession";
import { createDrillWatch, dealDrillWatch } from "../../Drill/utils/drillWatch";
import { playerOf } from "../../Drill/utils/player";
import { randomSeed } from "../../Drill/utils/randomSeed";
import { describeTarget } from "./describe";
import { meetsGoal } from "./goal";
import { landingOf } from "./judge";
import {
	dealTarget,
	startTarget,
	targetCallbacks,
	TARGET_POLICY,
	type TargetStage,
	type TargetState,
} from "./targetDrill";
import { targetWatch } from "./watch";
import type { MarkedRound } from "../../Drill/models/MarkedRound";
import type { DrillLock } from "../../Drill/models/DrillCallbacks";

const PLAYER = playerOf(DEFAULT_CONFIG);

const FRAME_LIMIT = 900;

const SPIN: TargetStage = {
	id: "spin",
	title: "Spin",
	goal: "Spin.",
	onMistake: "pause",
	families: ["tsd"],
	streak: 2,
};

const SLIDE: TargetStage = {
	id: "slide",
	title: "Slide",
	goal: "Slide.",
	onMistake: "pause",
	families: ["tuck"],
	streak: 2,
};

const STAGES: ReadonlyArray<TargetStage> = [SPIN, SLIDE];

const CALLBACKS = targetCallbacks(PLAYER);

const settle = (): Promise<void> => new Promise((resolve) => setTimeout(resolve, 0));

interface Described {
	readonly pass: ReadonlyArray<ScriptStep>;
	readonly miss: ReadonlyArray<ScriptStep>;
}

const described = (session: DrillSession<TargetState>): Described =>
	JSON.parse(describeTarget(session.state, PLAYER)) as Described;

const lockKeys = async (session: DrillSession<TargetState>, keys: ReadonlyArray<ScriptStep>) => {
	const { game } = session;
	let placed = false;

	game.on("place", () => (placed = true));
	game.input(keys);

	for (let frame = 0; frame < FRAME_LIMIT && !placed; frame++) game.step();

	await settle();
};

const started = (stage: TargetStage): DrillSession<TargetState> => {
	const session = createMutableState(
		createDrillSession(startTarget(stage, randomSeed()), new Game(DEFAULT_CONFIG.handling)),
	);

	dealDrill(session, CALLBACKS, "same");

	return session;
};

describe("target drill", () => {
	it.each(STAGES.map((stage) => [stage.id, stage] as const))(
		"passes the %s goal, deals a new board, and passes the stage after its streak",
		async (_, stage) => {
			const session = started(stage);
			const first = session.state.round;

			await lockKeys(session, described(session).pass);

			expect(session.status).toBe("playing");
			expect(session.state.streak).toBe(1);
			expect(session.state.round).not.toEqual(first);

			await lockKeys(session, described(session).pass);

			expect(session.passed).toEqual([stage.id]);
		},
	);

	it("deals a different board each round, also after a seed the generator skips", () => {
		let state = startTarget(SLIDE, 12345);
		const seen = [state.round.rows.join("/")];

		for (let round = 0; round < 40; round++) {
			state = dealTarget(state, "next");
			seen.push(state.round.rows.join("/"));
		}

		expect(seen.filter((rows, index) => rows === seen[index - 1])).toEqual([]);
	});

	it("shows a mistake card for a missed goal, and a retry deals the same board from its spawn", async () => {
		const session = started(SPIN);
		const { round } = session.state;

		await lockKeys(session, described(session).pass);
		await lockKeys(session, described(session).miss);

		expect(session.status).toBe("mistake");
		expect(session.mistake?.placed).not.toBeNull();
		expect(session.state.streak).toBe(0);

		const missed = session.state.round;

		retryDrill(session, CALLBACKS, TARGET_POLICY);

		expect(session.status).toBe("playing");
		expect(session.state.round).toBe(missed);
		expect(missed).not.toBe(round);
	});

	it("ends the round, passing nothing, when the judgement throws", () => {
		const failed = vi.spyOn(console, "error").mockImplementation(() => {});
		const state = startTarget(SPIN, 12345);

		expect(CALLBACKS.judge(state, {} as DrillLock)).toEqual({
			ok: true,
			next: state,
			isRoundOver: true,
			passed: null,
		});
		expect(failed).toHaveBeenCalledOnce();

		failed.mockRestore();
	});

	it("plays a passing move in Watch", async () => {
		const watch = createDrillWatch<MarkedRound>(new Game(DEMO_HANDLING));
		let placed: PlaceEvent | null = null;

		dealDrillWatch(watch, targetWatch("tsd"));
		watch.game.on("place", (event) => (placed = event));
		await settle();

		for (let frame = 0; frame < FRAME_LIMIT && placed === null; frame++) watch.game.step();

		if (placed === null) throw new Error("The Watch piece never locked");

		expect(watch.round?.narration[0]).toBe("T-spin double");
		expect(meetsGoal({ kind: "spin", spin: "normal", lines: 2 }, landingOf(placed))).toBe(true);
	});
});
