import {
	BAG,
	DEFAULT_GRAVITY,
	routePerfectClear,
	searchPerfectClear,
	type Handling,
	type Move,
	type MoveRules,
	type Mover,
	type Piece,
	type RouteStep,
	type SearchBudget,
	type SearchResult,
	type SearchState,
} from "@tetris-trainer/game";
import { searchStateOf } from "../../utils/searchStateOf";
import { playUntilPaused } from "./buildChecks";
import { loadOrder, planScript } from "./openerScript";
import { plan, startState, type Decision } from "./planner";
import type { Build } from "../models/Build";

export const FINISH_LOCKS = 10;

const RULES: MoveRules = {
	allow180: false,
	excluded: {},
	holeFreeOnly: false,
	ceiling: null,
	quadClearsOnly: false,
	deadRows: 0,
};

const BUDGET: SearchBudget = { nodes: 200_000, depth: FINISH_LOCKS, deadlineMs: null };

const INSTANT = { keyWait: 0, decisionWait: 0 };

const DEAL_TRIES = 50;

const moverOf = (handling: Handling, gravity: number): Mover => ({ handling, gravity });

export const finishSearch = (state: SearchState, handling: Handling, gravity = DEFAULT_GRAVITY): SearchResult =>
	searchPerfectClear(state, RULES, moverOf(handling, gravity), BUDGET);

export const finishRoute = (
	state: SearchState,
	handling: Handling,
	gravity = DEFAULT_GRAVITY,
): Array<RouteStep> | null => routePerfectClear(state, RULES, moverOf(handling, gravity), BUDGET);

export const finishStart = (
	build: Build,
	order: ReadonlyArray<Piece>,
	bag: ReadonlyArray<Piece>,
	handling: Handling,
): SearchState | null => {
	const decisions = plan(build, startState(order));

	if (decisions === null) return null;

	const places = decisions.filter((decision) => decision.kind === "place").length;
	const game = loadOrder(handling, [...order, ...bag]);
	let placed = 0;
	let start: SearchState | null = null;

	game.on("place", () => {
		placed++;

		if (placed < places) return;

		start = searchStateOf(game);
		game.pause();
	});
	game.input(planScript(decisions, INSTANT));
	playUntilPaused(game);

	return start;
};

const shuffled = (pieces: ReadonlyArray<Piece>, random: () => number): Array<Piece> => {
	const shuffle = [...pieces];

	for (let index = shuffle.length - 1; index > 0; index--) {
		const swap = Math.floor(random() * (index + 1));
		const piece = shuffle[index];
		const other = shuffle[swap];

		if (piece === undefined || other === undefined) continue;

		shuffle[index] = other;
		shuffle[swap] = piece;
	}

	return shuffle;
};

export const dealNextBag = (
	build: Build,
	order: ReadonlyArray<Piece>,
	handling: Handling,
	random = Math.random,
): Array<Piece> => {
	let bag = shuffled(BAG, random);

	for (let tries = 0; tries < DEAL_TRIES; tries++) {
		const start = finishStart(build, order, bag, handling);

		if (start === null || finishSearch(start, handling).kind === "reached") return bag;

		bag = shuffled(BAG, random);
	}

	return bag;
};

const name = (piece: Piece): string => piece.toUpperCase();

const isSlide = ({ keys }: Move): boolean => {
	const drop = keys.findIndex((step) => "hold" in step && step.hold === "softDrop");

	return drop >= 0 && keys.slice(drop + 1).some((step) => !("tap" in step) || step.tap !== "hardDrop");
};

const placeReason = (move: Move, isLast: boolean): string => {
	const piece = name(move.placement.mino);

	if (isLast) return `The ${piece} clears the last rows: perfect clear.`;

	if (move.spin !== "none") return `Spin the ${piece} into the gap.`;

	if (isSlide(move)) return `Soft drop the ${piece} and slide it in.`;

	return `Drop the ${piece} into the gap.`;
};

const placeDecision = (move: Move, reason: string): Decision => ({
	kind: "place",
	position: { placement: move.placement, after: [], description: reason, keys: move.keys },
	reason,
	keys: move.keys,
});

export const bestFinish = (search: SearchResult | null): Decision | null => {
	if (search?.kind !== "reached") return null;

	const step = search.firstSteps.find(({ kind }) => kind === "place") ?? search.firstSteps[0];

	return step ? placeDecision(step.move, placeReason(step.move, false)) : null;
};

export const routeDecisions = (route: ReadonlyArray<RouteStep>): Array<Decision> =>
	route.flatMap(({ kind, move }, index): Array<Decision> => {
		const place = placeDecision(move, placeReason(move, index === route.length - 1));

		return kind === "hold"
			? [{ kind: "hold", reason: `Hold: the gap takes the ${name(move.placement.mino)} first.` }, place]
			: [place];
	});
