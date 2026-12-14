import { ignore } from "opshot";
import { searchStateOf } from "../../../../logic/search/searchStateOf";
import { simBoardOf, type SimBoard } from "../../../../logic/search/sim/simBoard";
import type { WatchDeal } from "../models/WatchDeal";
import type { Game } from "@tetris-trainer/game";
import type { ReactNode } from "react";

export interface DrillWatchSession<R> {
	game: Game;
	count: number;
	round: R | null;
	board: SimBoard;
	lines: ReadonlyArray<ReactNode>;
	speed: number;
	isDone: boolean;
	clears: number;
	abort: AbortController;
	unsubscribe: () => void;
}

const NOTHING_TO_UNSUBSCRIBE = (): void => {};

export const createDrillWatch = <R>(game: Game): DrillWatchSession<R> => ({
	game: ignore(game),
	count: 0,
	round: null,
	board: ignore(simBoardOf(game.board)),
	lines: [],
	speed: 1,
	isDone: false,
	clears: 0,
	abort: ignore(new AbortController()),
	unsubscribe: ignore(NOTHING_TO_UNSUBSCRIBE),
});

export const stopDrillWatch = <R>(session: DrillWatchSession<R>): void => {
	session.abort.abort();
	session.unsubscribe();
	session.unsubscribe = ignore(NOTHING_TO_UNSUBSCRIBE);
	session.game.pause();
};

export const dealDrillWatch = <R>(session: DrillWatchSession<R>, deal: WatchDeal<R>): void => {
	const { game } = session;
	const { round, load, locks, play } = deal;
	const abort = new AbortController();
	let placed = 0;

	const showBoard = (): void => {
		session.board = ignore(simBoardOf(game.board));
	};

	const isActive = (): boolean => !abort.signal.aborted;

	const finish = (): void => {
		game.pause();
		session.isDone = true;
	};

	const playTurn = async (): Promise<void> => {
		game.pause();

		try {
			const { steps, line } = await play(searchStateOf(game), abort.signal);

			if (!isActive()) return;

			game.input(steps);

			if (line !== null) session.lines = [...session.lines, line];

			game.resume();
		} catch (error) {
			if (abort.signal.aborted) return;

			console.error("The Watch round could not play its piece", error);

			if (isActive()) finish();
		}
	};

	session.abort.abort();
	session.unsubscribe();
	load(game);
	game.setSpeed(session.speed);
	game.setUserInput(false);

	const offSpawn = game.on("spawn", ({ fromHold }) => {
		if (isActive() && !fromHold && placed < locks) void playTurn();
	});
	const offPlace = game.on("place", () => {
		if (!isActive()) return;

		placed++;
		showBoard();

		if (placed < locks) return;

		finish();
		session.clears++;
	});

	session.unsubscribe = ignore(() => {
		offSpawn();
		offPlace();
	});
	session.abort = ignore(abort);
	session.count++;
	session.round = ignore(round);
	showBoard();
	session.lines = [];
	session.isDone = false;
	void playTurn();
};

export const setDrillWatchSpeed = <R>(session: DrillWatchSession<R>, speed: number): void => {
	session.speed = speed;
	session.game.setSpeed(speed);
};
