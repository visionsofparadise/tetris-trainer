import { ignore } from "opshot";
import { DEMO_HANDLING } from "../../../../utils/demoHandling";
import { dealRound, FINISH_ROWS, finishRoute, finishStart, routeDecisions, type Round } from "./finish";
import { DEMO_PACING, loadOrder, planScript } from "./openerScript";
import { categorize, dealOrder, pickCategory, type Category, type OrderFilter } from "./orders";
import { plan, startState, type Decision } from "./planner";
import type { Build } from "../models/Build";
import type { Game, Piece } from "@tetris-trainer/game";

const FINISH_GRAVITY = 0;

const finishDecisions = (build: Build, { order, pieces, isFillable }: Round): Array<Decision> => {
	const start =
		build.finish && isFillable ? finishStart(build, order, pieces.slice(order.length), DEMO_HANDLING) : null;
	const route = start && finishRoute(start, DEMO_HANDLING, FINISH_ROWS, FINISH_GRAVITY);

	return route ? routeDecisions(route) : [];
};

export interface WatchSession {
	game: Game;
	filter: OrderFilter;
	order: Array<Piece>;
	isFillable: boolean;
	category: Category;
	decisions: Array<Decision>;
	index: number;
	speed: number;
	round: number;
	isDone: boolean;
	clears: number;
	unsubscribe: () => void;
}

const NOTHING_TO_UNSUBSCRIBE = (): void => {};

export const initialWatch = (build: Build, game: Game): WatchSession => {
	const order = dealOrder(build, pickCategory("no-hold"));

	return {
		game: ignore(game),
		filter: "no-hold",
		order,
		isFillable: true,
		category: categorize(build, order),
		decisions: [],
		index: 0,
		speed: 1,
		round: 0,
		isDone: false,
		clears: 0,
		unsubscribe: ignore(NOTHING_TO_UNSUBSCRIBE),
	};
};

export const dealWatch = (
	session: WatchSession,
	build: Build,
	category: Category = pickCategory(session.filter),
): void => {
	const round = dealRound(build, category, DEMO_HANDLING);
	const { order, pieces, isFillable } = round;
	const planned = plan(build, startState(order));
	const decisions = planned && [...planned, ...finishDecisions(build, round)];
	const { game } = session;

	session.unsubscribe();
	session.unsubscribe = ignore(NOTHING_TO_UNSUBSCRIBE);
	loadOrder(game, pieces);

	if (build.finish) game.setGravity(FINISH_GRAVITY);

	session.order = order;
	session.isFillable = isFillable;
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
			session.index++;

			if (session.index < decisions.length) return;

			game.pause();

			if (!isFillable) {
				session.isDone = true;

				return;
			}

			session.clears++;
			dealWatch(session, build);
		};

		game.input(planScript(decisions, DEMO_PACING));

		const offPlace = game.on("place", handleDecision);
		const offHold = game.on("hold", handleDecision);

		session.unsubscribe = ignore(() => {
			offPlace();
			offHold();
		});
		game.resume();
	}
};

export const stopWatch = (session: WatchSession): void => {
	session.unsubscribe();
	session.unsubscribe = ignore(NOTHING_TO_UNSUBSCRIBE);
	session.game.pause();
};

export const setWatchFilter = (session: WatchSession, build: Build, filter: OrderFilter): void => {
	session.filter = filter;
	dealWatch(session, build);
};

export const setWatchSpeed = (session: WatchSession, speed: number): void => {
	session.speed = speed;
	session.game.setSpeed(speed);
};
