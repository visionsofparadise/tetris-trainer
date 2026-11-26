import { DEFAULT_CONFIG, LIVE_BUDGET, searchQuadReady } from "@tetris-trainer/game";
import { createMutableState } from "opshot";
import { describe, expect, it, vi } from "vitest";
import { createLocalSearch } from "../../utils/localSearch";
import { searchStateOf } from "../../../utils/searchStateOf";
import { continueDrill } from "../../utils/drillRecovery";
import { createDrillSession, dealDrill, type DrillSession } from "../../utils/drillSession";
import { createDrillWatch, dealDrillWatch, stopDrillWatch } from "../../utils/drillWatch";
import { playerOf } from "../../utils/player";
import { randomSeed } from "../../utils/randomSeed";
import { loadSlide } from "../../../utils/loadSlide";
import { DEV_BOARDS, devDeal, devKeys, devOpening, devStart, type DevBoardName } from "./devBoards";
import { chooseMove, choiceKeys } from "./policy";
import { goalOf, moverOf, wellsRules } from "./rules";
import { NINE_ZERO_SLIDES, SIX_THREE_SLIDES } from "./slides";
import { wellStage, type WellStageId } from "./stages";
import { playAsUser } from "./userPlay";
import { startWells, wellsCallbacks, wellsPolicy, type WellsState } from "./wellsDrill";
import { wellsWatch } from "./watch";
import type { WellStage } from "./stages";
import type { WellsContext } from "../models/WellsContext";

const JUDGE: WellsContext = { player: playerOf(DEFAULT_CONFIG), search: createLocalSearch() };

const CALLBACKS = wellsCallbacks(JUDGE);

const POLICY = wellsPolicy();

const RULE_KINDS = ["well-blocked", "wrong-side", "non-quad-clear"];

const WATCH_LOCKS = 5;

const FRAME_LIMIT = 20000;

const settle = (): Promise<void> => new Promise((resolve) => setTimeout(resolve, 0));

type WellsSession = DrillSession<WellsState>;

const sessionFrom = (state: WellsState): WellsSession => {
	const session = createMutableState(createDrillSession(state));

	dealDrill(session, CALLBACKS, "same");

	return session;
};

const sessionOn = (stageId: WellStageId): WellsSession => sessionFrom(startWells(wellStage(stageId), randomSeed()));

const devSession = (name: DevBoardName): WellsSession => {
	const dev = DEV_BOARDS[name];
	const opening = devOpening(dev);
	const session = sessionFrom({ ...startWells(wellStage(dev.stage), randomSeed()), opening });

	playAsUser(session.game, devKeys(dev, opening, JUDGE.player), JUDGE.player.handling);

	return session;
};

const policyLock = async (session: WellsSession): Promise<void> => {
	const { stage } = session.state;
	const spawn = searchStateOf(session.game);
	const rules = wellsRules(stage, true, spawn.board);
	const mover = moverOf(JUDGE.player);
	const before = searchQuadReady(spawn, goalOf(stage), rules, mover, { ...LIVE_BUDGET, deadlineMs: null });

	playAsUser(session.game, choiceKeys(chooseMove(spawn, before, stage, rules, mover, false)), JUDGE.player.handling);
	await settle();
};

describe("Column wells lesson", () => {
	it("plays ten 9-0 locks by the policy without a rule mistake", async () => {
		const session = sessionOn("nine-zero");
		const kinds: Array<string> = [];

		for (let lock = 0; lock < 10; lock++) {
			await policyLock(session);

			if (session.mistake) {
				kinds.push(session.mistake.kind);
				continueDrill(session, CALLBACKS, POLICY);
			}
		}

		expect(kinds.filter((kind) => RULE_KINDS.includes(kind))).toEqual([]);
	});

	it("restarts the run after a mistake in a restart stage", async () => {
		const session = devSession("well-blocked");

		await settle();

		expect(session.mistake?.kind).toBe("well-blocked");

		continueDrill(session, CALLBACKS, POLICY);

		expect(session.status).toBe("playing");
		expect(session.state).toMatchObject({ lines: 0, mistakes: 0 });
		expect(searchStateOf(session.game).board.rows.every((row) => row === 0)).toBe(true);
	});

	it("resumes after the failed lock in a pause stage, the mistake counted", async () => {
		const session = devSession("non-quad-clear");

		await settle();

		expect(session.mistake?.kind).toBe("non-quad-clear");

		const placed = session.game.snapshot();

		continueDrill(session, CALLBACKS, POLICY);

		expect(session.status).toBe("playing");
		expect(session.state.mistakes).toBe(1);
		expect(session.game.snapshot().engine.board).toEqual(placed.engine.board);
	});

	it("passes the stage, counts the clear and deals the next round on the lock that meets the goal", async () => {
		const dev = DEV_BOARDS["lines-pass"];
		const callbacks = wellsCallbacks(JUDGE, devDeal(dev));
		const session = createMutableState(createDrillSession(devStart(dev)(wellStage(dev.stage), randomSeed())));

		dealDrill(session, callbacks, "same");

		expect(session.state).toMatchObject({ round: 0, lines: 36, opening: devOpening(dev) });

		playAsUser(session.game, devKeys(dev, devOpening(dev), JUDGE.player), JUDGE.player.handling);
		await vi.waitFor(() => expect(session.clears).toBe(1));

		expect(session.passed).toEqual(["nine-zero"]);
		expect(session.status).toBe("playing");
		expect(session.state).toMatchObject({ round: 1, lines: 0, mistakes: 0, converted: 1 });
		expect(session.state.opening).not.toBe(devOpening(dev));
		expect(searchStateOf(session.game).board.rows.every((row) => row === 0)).toBe(true);
	});

	it.each([
		["nine-zero", /^(Stack|Beside the well|Quad): [IJLOSTZ]$/],
		["six-three", /^(Six-side|Three-side|Quad): [IJLOSTZ]$/],
	] as const)("plays a %s Watch round and narrates each piece's side", async (stageId, narration) => {
		const session = createDrillWatch<WellStage>();

		dealDrillWatch(session, { ...wellsWatch(JUDGE.search, wellStage(stageId)), locks: WATCH_LOCKS });

		for (let frame = 0; frame < FRAME_LIMIT && !session.isDone; frame++) {
			session.game.step();
			await settle();
		}

		expect(session.isDone).toBe(true);
		expect(session.lines).toHaveLength(WATCH_LOCKS);
		expect(session.lines.every((line) => narration.test(line))).toBe(true);
	});

	it("stops a Watch round's thinking and search once the round is stopped", async () => {
		const quadReady = vi.fn(JUDGE.search.quadReady);
		const session = createDrillWatch<WellStage>();

		dealDrillWatch(session, wellsWatch({ ...JUDGE.search, quadReady }, wellStage("nine-zero")));
		stopDrillWatch(session);
		await new Promise((resolve) => setTimeout(resolve, 400));

		expect(quadReady).not.toHaveBeenCalled();
		expect(session.lines).toEqual([]);
	});

	it.each([...NINE_ZERO_SLIDES, ...SIX_THREE_SLIDES].map((slide) => [slide.title, slide] as const))(
		"loads the %s slide",
		(_, slide) => {
			expect(() => loadSlide(slide)).not.toThrow();
		},
	);
});
