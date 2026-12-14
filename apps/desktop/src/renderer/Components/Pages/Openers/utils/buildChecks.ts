import { Game, samePlacement, type PlaceEvent, type Piece } from "@tetris-trainer/game";
import { DEMO_HANDLING } from "../../../../utils/demoHandling";
import { loadOrder, planScript } from "./openerScript";
import { ordersByCategory } from "./orders";
import { plan, startState } from "./planner";
import type { PracticeSession } from "./practiceSession";
import type { Build } from "../models/Build";

const INSTANT = { keyWait: 0, decisionWait: 0 };
const FRAME_LIMIT = 3000;

export const playUntilPaused = (game: Game): void => {
	for (let frame = 0; frame < FRAME_LIMIT && !game.isPaused; frame++) game.step();
};

export const playRound = (session: Pick<PracticeSession, "game" | "clears">): void => {
	const { game, clears } = session;

	for (let frame = 0; frame < FRAME_LIMIT && !game.isPaused && session.clears === clears; frame++) game.step();
};

export const playPlan = (build: Build, order: ReadonlyArray<Piece>): Array<PlaceEvent> => {
	const decisions = plan(build, startState(order)) ?? [];
	const places = decisions.filter((decision) => decision.kind === "place").length;
	const game = loadOrder(new Game(DEMO_HANDLING), order);
	const placed: Array<PlaceEvent> = [];

	game.on("place", (event) => {
		placed.push(event);

		if (placed.length === places) game.pause();
	});
	game.input(planScript(decisions, INSTANT));
	playUntilPaused(game);

	return placed;
};

const orderProblem = (build: Build, order: ReadonlyArray<Piece>): Array<string> => {
	const positions = (plan(build, startState(order)) ?? []).flatMap((decision) =>
		decision.kind === "place" ? [decision.position.placement] : [],
	);
	const placed = playPlan(build, order);
	const isBuilt =
		placed.length === positions.length &&
		placed.every(({ placement }, index) => {
			const position = positions[index];

			return position !== undefined && samePlacement(placement, position);
		});

	return isBuilt ? [] : [`Order ${order.join("").toUpperCase()} misses its positions`];
};

export const buildProblems = (build: Build): Array<string> => {
	const { "no-hold": noHold, hold } = ordersByCategory(build);

	return [...noHold, ...hold].flatMap((order) => orderProblem(build, order));
};
