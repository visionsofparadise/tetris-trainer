import { deckSlides } from "../../Slides/utils/deckSlides";
import { NineZeroLearn } from "../NineZero/Learn";
import { SixThreeLearn } from "../SixThree/Learn";
import type { AppContext } from "../../../../models/AppContext";
import { glyphText } from "../../../Board/Pieces/utils/glyphText";
import { DEFAULT_CONFIG, Game } from "@tetris-trainer/game";
import { DEMO_HANDLING } from "../../../../utils/demoHandling";
import { createMutableState } from "opshot";
import { describe, expect, it, vi } from "vitest";
import { createLocalSearch } from "../../Drill/utils/localSearch";
import { searchStateOf } from "../../../../logic/search/searchStateOf";
import { continueDrill } from "../../Drill/utils/drillRecovery";
import { createDrillSession, dealDrill, type DrillSession } from "../../Drill/utils/drillSession";
import { createDrillWatch, dealDrillWatch, stopDrillWatch } from "../../Drill/utils/drillWatch";
import { playerOf } from "../../Drill/utils/player";
import { randomSeed } from "../../Drill/utils/randomSeed";
import { loadSlide } from "../../Slides/utils/loadSlide";
import { DEV_BOARDS, devDeal, devKeys, devOpening, devStart, type DevBoardName } from "./devBoards";
import { chooseMove, choiceKeys } from "./policy";
import { goalOf, moverOf, wellsRules } from "./rules";
import { wellStage, type WellStageId } from "./stages";
import { playAsUser } from "./userPlay";
import { startWells, wellsCallbacks, wellsPolicy, type WellsState } from "./wellsDrill";
import { wellsWatch } from "./watch";
import type { WellStage } from "./stages";
import type { WellsContext } from "../models/WellsContext";
import { LIVE_BUDGET } from "../../../../logic/search/budgets";
import { searchQuadReady } from "../../../../logic/search/quad";

const NINE_ZERO_SLIDES = deckSlides(await NineZeroLearn({ context: {} as AppContext }));
const SIX_THREE_SLIDES = deckSlides(await SixThreeLearn({ context: {} as AppContext }));

const JUDGE: WellsContext = { player: playerOf(DEFAULT_CONFIG), search: createLocalSearch() };

const CALLBACKS = wellsCallbacks(JUDGE);

const POLICY = wellsPolicy();

const RULE_KINDS = ["well-blocked", "wrong-side", "non-quad-clear"];

const WATCH_LOCKS = 5;

const FRAME_LIMIT = 20000;

const settle = (): Promise<void> => new Promise((resolve) => setTimeout(resolve, 0));

type WellsSession = DrillSession<WellsState>;

const sessionFrom = (state: WellsState): WellsSession => {
	const session = createMutableState(createDrillSession(state, new Game(DEFAULT_CONFIG.handling)));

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

	it("restarts the run after a mistake", async () => {
		const session = devSession("well-blocked");

		await settle();

		expect(session.mistake?.kind).toBe("well-blocked");

		continueDrill(session, CALLBACKS, POLICY);

		expect(session.status).toBe("playing");
		expect(session.state).toMatchObject({ lines: 0, mistakes: 0 });
		expect(searchStateOf(session.game).board.rows.every((row) => row === 0)).toBe(true);
	});

	it("passes the stage, counts the clear and deals the next round on the lock that meets the goal", async () => {
		const dev = DEV_BOARDS["lines-pass"];
		const callbacks = wellsCallbacks(JUDGE, devDeal(dev));
		const session = createMutableState(
			createDrillSession(devStart(dev)(wellStage(dev.stage), randomSeed()), new Game(DEFAULT_CONFIG.handling)),
		);

		dealDrill(session, callbacks, "same");

		expect(session.state).toMatchObject({ round: 0, lines: 36, opening: devOpening(dev) });

		playAsUser(session.game, devKeys(dev, devOpening(dev), JUDGE.player), JUDGE.player.handling);
		await vi.waitFor(() => expect(session.clears).toBe(1));

		expect(session.passed).toEqual(["nine-zero"]);
		expect(session.status).toBe("playing");
		expect(session.state).toMatchObject({ round: 1, lines: 0, mistakes: 0 });
		expect(session.state.opening).not.toBe(devOpening(dev));
		expect(searchStateOf(session.game).board.rows.every((row) => row === 0)).toBe(true);
	});

	it.each([
		["nine-zero", /^(Stack|Quad): [IJLOSTZ]$/],
		["six-three", /^(Six-side|Three-side|Quad): [IJLOSTZ]$/],
	] as const)("plays a %s Watch round and narrates each piece's side", async (stageId, narration) => {
		const session = createDrillWatch<WellStage>(new Game(DEMO_HANDLING));

		dealDrillWatch(session, { ...wellsWatch(JUDGE.search, wellStage(stageId)), locks: WATCH_LOCKS });

		for (let frame = 0; frame < FRAME_LIMIT && !session.isDone; frame++) {
			session.game.step();
			await settle();
		}

		expect(session.isDone).toBe(true);
		expect(session.lines).toHaveLength(WATCH_LOCKS);
		expect(session.lines.every((line) => narration.test(glyphText(line)))).toBe(true);
	});

	it("stops a Watch round's thinking and search once the round is stopped", async () => {
		const quadReady = vi.fn(JUDGE.search.quadReady);
		const session = createDrillWatch<WellStage>(new Game(DEMO_HANDLING));

		dealDrillWatch(session, wellsWatch({ ...JUDGE.search, quadReady }, wellStage("nine-zero")));
		stopDrillWatch(session);
		await new Promise((resolve) => setTimeout(resolve, 400));

		expect(quadReady).not.toHaveBeenCalled();
		expect(session.lines).toEqual([]);
	});

	it.each([...NINE_ZERO_SLIDES, ...SIX_THREE_SLIDES].map((slide) => [slide.title, slide] as const))(
		"loads the %s slide",
		(_, slide) => {
			expect(() => loadSlide(new Game(DEMO_HANDLING), slide)).not.toThrow();
		},
	);
});
