import { glyphText } from "../../../Board/Pieces/utils/glyphText";
import {
	DEFAULT_CONFIG,
	Game,
	type GameEvent,
	Mino,
	type PlaceEvent,
	type Placement,
	placementCells,
	type ScriptStep,
} from "@tetris-trainer/game";
import { describe, expect, it } from "vitest";
import { createLocalSearch } from "../../Drill/utils/localSearch";
import { searchStateOf } from "../../../../logic/search/searchStateOf";
import { playerOf } from "../../Drill/utils/player";
import { loadOpening, type WellsOpening } from "./boards";
import { DEV_BOARDS, devOpening, type DevBoardName } from "./devBoards";
import { callLock, type WellsCall } from "./judge";
import { moverOf } from "./rules";
import { wellStage, type WellStageId } from "./stages";
import { playAsUser } from "./userPlay";
import type { WellsContext } from "../models/WellsContext";
import { generateMoves } from "../../../../logic/search/moves";
import { cellsKey } from "../../../../utils/cells";

const JUDGE: WellsContext = { player: playerOf(DEFAULT_CONFIG), search: createLocalSearch() };

const OPEN_RULES = {
	allow180: true,
	excluded: {},
	holeFreeOnly: false,
	ceiling: null,
	quadClearsOnly: false,
	deadRows: 0,
};

const HOLD: ReadonlyArray<ScriptStep> = [{ tap: "hold" }];

const MISTAKE_BOARDS = ["well-blocked", "wrong-side", "hole", "homeless", "non-quad-clear"] as const;

const judgeOpening = async (stageId: WellStageId, opening: WellsOpening, play: Placement): Promise<WellsCall> => {
	const { player } = JUDGE;
	const game = loadOpening(new Game(player.handling), opening);
	const before = searchStateOf(game);
	const target = cellsKey(placementCells(play));
	const move = generateMoves(before.board, play.mino, OPEN_RULES, moverOf(player)).find(
		({ cells }) => cellsKey(cells) === target,
	);
	const events: Array<PlaceEvent> = [];

	game.on("place", (event) => events.push(event));
	playAsUser(game, [...(play.mino === before.current ? [] : HOLD), ...(move?.keys ?? [])], player.handling);

	const [event] = events;

	if (!event) throw new Error("The play did not lock");

	return callLock(wellStage(stageId), null, { event, before, after: searchStateOf(game) }, JUDGE);
};

const judgeDev = (name: DevBoardName): Promise<WellsCall> => {
	const dev = DEV_BOARDS[name];

	return judgeOpening(dev.stage, devOpening(dev), dev.play);
};

const mistakeOf = (call: WellsCall) => (call.ok ? null : call.mistake);

describe("Column wells judge", () => {
	it.each(MISTAKE_BOARDS)("names %s and shows a passing placement", async (name) => {
		const mistake = mistakeOf(await judgeDev(name));

		expect(mistake?.kind).toBe(name);
		expect(mistake?.best).not.toBeNull();
		expect(mistake?.overlays?.some((overlay) => overlay.kind === "rowLine")).toBe(true);
	});

	it.each(MISTAKE_BOARDS)("shows a %s card's green placement that the judge passes", async (name) => {
		const dev = DEV_BOARDS[name];
		const best = mistakeOf(await judgeDev(name))?.best;

		if (!best) throw new Error(`The ${name} card has no green placement`);

		expect(await judgeOpening(dev.stage, devOpening(dev), best)).toMatchObject({ ok: true });
	});

	it("shows a green the judge passes for an S dropped in the well with a T next", async () => {
		const opening: WellsOpening = { board: [], queue: [Mino.S, Mino.T, Mino.O, Mino.I, Mino.J, Mino.L], seed: 1 };
		const best = mistakeOf(
			await judgeOpening("nine-zero", opening, { mino: Mino.S, orientation: "right", column: 8, row: 0 }),
		)?.best;

		expect(best === null || best === undefined ? null : await judgeOpening("nine-zero", opening, best)).toMatchObject(
			{
				ok: true,
			},
		);
	});

	it("offers no hold to a player who already held", async () => {
		const held = await judgeOpening(
			"nine-zero",
			{ board: [], queue: [Mino.O, Mino.S, Mino.T, Mino.I, Mino.J, Mino.L], seed: 1 },
			{ mino: Mino.S, orientation: "spawn", column: 0, row: 0 },
		);

		expect(held).toMatchObject({ ok: true });
	});

	it("explains a hole the hold piece avoids and a homeless set", async () => {
		const hole = mistakeOf(await judgeDev("hole"));

		expect(hole).toMatchObject({ best: { mino: Mino.O } });
		expect(glyphText(hole?.detail)).toBe("Hold for the O: it has a clean spot.");
		expect(glyphText(mistakeOf(await judgeDev("homeless"))?.detail)).toBe("No clean spot left for L O J.");
	});

	it("passes a quad", async () => {
		expect(await judgeDev("lines-pass")).toMatchObject({ ok: true });
	});

	it("passes a clean placement and a hole no piece in reach avoids", async () => {
		const flat: WellsOpening = { board: [], queue: [Mino.O, Mino.T, Mino.I, Mino.J, Mino.L, Mino.S], seed: 1 };
		const forced: WellsOpening = { board: [], queue: [Mino.S, Mino.Z, Mino.O, Mino.T, Mino.I, Mino.J], seed: 1 };

		expect(
			await judgeOpening("nine-zero", flat, { mino: Mino.O, orientation: "spawn", column: 0, row: 0 }),
		).toMatchObject({
			ok: true,
		});
		expect(
			await judgeOpening("nine-zero", forced, { mino: Mino.S, orientation: "spawn", column: 0, row: 0 }),
		).toMatchObject({ ok: true });
	});

	it("blocks the well with an I that clears nothing", async () => {
		const opening: WellsOpening = { board: [], queue: [Mino.I, Mino.O, Mino.T, Mino.J, Mino.L], seed: 1 };
		const call = await judgeOpening("nine-zero", opening, { mino: Mino.I, orientation: "right", column: 9, row: 0 });

		expect(mistakeOf(call)?.kind).toBe("well-blocked");
	});

	it("lets the well floor rise over a forced floor hole, then quads above it", async () => {
		const forced: ReadonlyArray<GameEvent> = [{ mino: Mino.S, orientation: "spawn", column: 0, row: 0 }];
		const raise: Placement = { mino: Mino.J, orientation: "spawn", column: 7, row: 0 };
		const raised = await judgeOpening(
			"nine-zero",
			{ board: forced, queue: [Mino.J, Mino.O, Mino.T, Mino.I, Mino.L, Mino.Z], seed: 1 },
			raise,
		);
		const quad = await judgeOpening(
			"nine-zero",
			{
				board: [
					{ column: 9, amount: 4 },
					{ column: 2, amount: 1 },
				],
				queue: [Mino.I, Mino.O, Mino.T, Mino.J, Mino.L, Mino.Z],
				seed: 1,
			},
			{ mino: Mino.I, orientation: "right", column: 9, row: 1 },
		);

		expect(raised).toMatchObject({ ok: true });
		expect(quad).toMatchObject({ ok: true });
	});
});
