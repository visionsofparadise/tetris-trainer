import { BAG, DEFAULT_GRAVITY, Game, type Handling, type Piece } from "@tetris-trainer/game";
import { routePerfectClear, searchPerfectClear } from "../../../../logic/search/perfectClear";
import { searchStateOf } from "../../../../logic/search/searchStateOf";
import { PieceGlyph } from "../../../Board/Pieces/Glyph";
import { playUntilPaused } from "./buildChecks";
import { loadOrder, planScript } from "./openerScript";
import { dealOrder, type Category } from "./orders";
import { plan, startState, type Decision } from "./planner";
import type { MoveRules } from "../../../../logic/search/moves";
import type { Move, Mover } from "../../../../logic/search/moves";
import type { RouteStep, SearchBudget, SearchResult, SearchState } from "../../../../logic/search/searchState";
import type { Build } from "../models/Build";
import type { ReactNode } from "react";

export const FINISH_ROWS = 4;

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

export const finishSearch = (state: SearchState, handling: Handling, rows = FINISH_ROWS): SearchResult =>
	searchPerfectClear(state, rows, RULES, moverOf(handling, DEFAULT_GRAVITY), BUDGET);

export const finishSearchOf = (game: Game, handling: Handling): SearchResult =>
	finishSearch(searchStateOf(game), handling, FINISH_ROWS - game.stats.lines);

export const finishRoute = (
	state: SearchState,
	handling: Handling,
	rows = FINISH_ROWS,
	gravity = DEFAULT_GRAVITY,
): Array<RouteStep> | null => routePerfectClear(state, rows, RULES, moverOf(handling, gravity), BUDGET);

export const finishStart = (
	build: Build,
	order: ReadonlyArray<Piece>,
	bag: ReadonlyArray<Piece>,
	handling: Handling,
): SearchState | null => {
	const decisions = plan(build, startState(order));

	if (decisions === null) return null;

	const places = decisions.filter((decision) => decision.kind === "place").length;
	const game = loadOrder(new Game(handling), [...order, ...bag]);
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

const dealNextBag = (
	build: Build,
	order: ReadonlyArray<Piece>,
	handling: Handling,
	isFillable: boolean,
	random: () => number,
): Array<Piece> => {
	let bag = shuffled(BAG, random);

	for (let tries = 0; tries < DEAL_TRIES; tries++) {
		const start = finishStart(build, order, bag, handling);

		if (start === null || (finishSearch(start, handling).kind === "reached") === isFillable) return bag;

		bag = shuffled(BAG, random);
	}

	return bag;
};

const BUILDABLE: ReadonlyArray<Category> = ["no-hold", "hold"];

const NO_FILL_SHARE = 1 / 2;

export interface Round {
	readonly order: Array<Piece>;
	readonly pieces: Array<Piece>;
	readonly isFillable: boolean;
}

export const dealRound = (build: Build, category: Category, handling: Handling, random = Math.random): Round => {
	if (!build.finish) {
		const order = dealOrder(build, category, random);

		return { order, pieces: order, isFillable: true };
	}

	const isFillable = category !== "impossible" || random() >= NO_FILL_SHARE;
	const dealt = isFillable ? category : (BUILDABLE[Math.floor(random() * BUILDABLE.length)] ?? "hold");
	const order = dealOrder(build, dealt, random);

	return { order, pieces: [...order, ...dealNextBag(build, order, handling, isFillable, random)], isFillable };
};

export const NO_FILL = "No order of the next pieces and hold fills the gap.";

const isSlide = ({ keys }: Move): boolean => {
	const drop = keys.findIndex((step) => "hold" in step && step.hold === "softDrop");

	return drop >= 0 && keys.slice(drop + 1).some((step) => !("tap" in step) || step.tap !== "hardDrop");
};

const placeReason = (move: Move, isLast: boolean): ReactNode => {
	const piece = <PieceGlyph mino={move.placement.mino} />;

	if (isLast) return <>The {piece} clears the last rows: perfect clear.</>;

	if (move.spin !== "none") return <>Spin the {piece} into the gap.</>;

	if (isSlide(move)) return <>Soft drop the {piece} and slide it in.</>;

	return <>Drop the {piece} into the gap.</>;
};

const placeDecision = (move: Move, reason: ReactNode): Decision => ({
	kind: "place",
	position: { placement: move.placement, after: [], description: reason, keys: move.keys },
	reason,
	keys: move.keys,
});

export const bestFinish = (search: SearchResult | null, prefer: RouteStep["kind"] = "place"): Decision | null => {
	if (search?.kind !== "reached") return null;

	const step = search.firstSteps.find(({ kind }) => kind === prefer) ?? search.firstSteps[0];

	return step ? placeDecision(step.move, placeReason(step.move, false)) : null;
};

interface FinishMistake {
	readonly kind: "placement" | "hold";
	readonly detail: string;
	readonly best: Decision | null;
}

export const lockMistake = (before: SearchResult | null): FinishMistake =>
	before?.kind === "reached" && before.firstSteps.every(({ kind }) => kind === "hold")
		? { kind: "hold", detail: "Every fill from here holds this piece first.", best: bestFinish(before, "hold") }
		: { kind: "placement", detail: "No fill of the gap is left from this spot.", best: bestFinish(before) };

export const holdMistake = (before: SearchResult | null): FinishMistake => ({
	kind: "hold",
	detail: "Holding here leaves no fill of the gap.",
	best: bestFinish(before),
});

export const routeDecisions = (route: ReadonlyArray<RouteStep>): Array<Decision> =>
	route.flatMap(({ kind, move }, index): Array<Decision> => {
		const place = placeDecision(move, placeReason(move, index === route.length - 1));

		return kind === "hold"
			? [
					{
						kind: "hold",
						reason: (
							<>
								Hold: the gap takes the <PieceGlyph mino={move.placement.mino} /> first.
							</>
						),
					},
					place,
				]
			: [place];
	});
