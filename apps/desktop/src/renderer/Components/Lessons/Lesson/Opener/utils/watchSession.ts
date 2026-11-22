import { DEMO_HANDLING } from "@tetris-trainer/game";
import { ignore } from "opshot";
import { DEMO_PACING, loadOrder, planScript } from "./openerScript";
import { categorize, dealOrder, pickCategory, type Category, type OrderFilter } from "./orders";
import { plan, startState, type Decision } from "./planner";
import type { Build } from "../models/Build";
import type { Game, Piece } from "@tetris-trainer/game";

export interface WatchSession {
	game: Game;
	filter: OrderFilter;
	order: Array<Piece>;
	category: Category;
	decisions: Array<Decision>;
	index: number;
	speed: number;
	round: number;
	isDone: boolean;
	clears: number;
}

export const initialWatch = (build: Build): WatchSession => {
	const order = dealOrder(build, pickCategory("no-hold"));
	const game = loadOrder(DEMO_HANDLING, order);

	game.pause();

	return {
		game: ignore(game),
		filter: "no-hold",
		order,
		category: categorize(build, order),
		decisions: [],
		index: 0,
		speed: 1,
		round: 0,
		isDone: false,
		clears: 0,
	};
};

export const dealWatch = (
	session: WatchSession,
	build: Build,
	category: Category = pickCategory(session.filter),
): void => {
	const order = dealOrder(build, category);
	const decisions = plan(build, startState(order));
	const game = loadOrder(DEMO_HANDLING, order);

	session.order = order;
	session.category = categorize(build, order);
	session.decisions = decisions ?? [];
	session.index = 0;
	session.round++;
	session.isDone = decisions === null;
	game.setSpeed(session.speed);
	game.setUserInput(false);

	if (decisions === null) {
		game.pause();
	} else {
		const handleDecision = () => {
			if (session.game !== game) return;

			session.index++;

			if (session.index < decisions.length) return;

			game.pause();
			session.clears++;
			dealWatch(session, build);
		};

		game.input(planScript(decisions, DEMO_PACING));
		game.on("place", handleDecision);
		game.on("hold", handleDecision);
	}

	session.game = ignore(game);
};

export const setWatchFilter = (session: WatchSession, build: Build, filter: OrderFilter): void => {
	session.filter = filter;
	dealWatch(session, build);
};

export const setWatchSpeed = (session: WatchSession, speed: number): void => {
	session.speed = speed;
	session.game.setSpeed(speed);
};
