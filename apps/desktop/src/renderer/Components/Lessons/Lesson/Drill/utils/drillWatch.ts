import { simBoardOf, type Game, type ScriptStep, type SearchState, type SimBoard } from "@tetris-trainer/game";
import { ignore } from "opshot";
import { pausedGame } from "./pausedGame";
import { searchStateOf } from "./searchStateOf";

interface WatchTurn {
	readonly steps: ReadonlyArray<ScriptStep>;
	readonly line: string | null;
}

export interface WatchDeal<R> {
	readonly round: R;
	readonly game: Game;
	readonly locks: number;
	readonly play: (spawn: SearchState, signal: AbortSignal) => Promise<WatchTurn>;
}

export interface DrillWatchSession<R> {
	game: Game;
	count: number;
	round: R | null;
	board: SimBoard;
	lines: ReadonlyArray<string>;
	speed: number;
	isDone: boolean;
	clears: number;
	abort: AbortController;
}

export const createDrillWatch = <R>(): DrillWatchSession<R> => {
	const game = pausedGame();

	return {
		game: ignore(game),
		count: 0,
		round: null,
		board: ignore(simBoardOf(game.board)),
		lines: [],
		speed: 1,
		isDone: false,
		clears: 0,
		abort: ignore(new AbortController()),
	};
};

export const stopDrillWatch = <R>(session: DrillWatchSession<R>): void => {
	session.abort.abort();
	session.game.pause();
};

export const dealDrillWatch = <R>(session: DrillWatchSession<R>, deal: WatchDeal<R>): void => {
	const { round, game, locks, play } = deal;
	const abort = new AbortController();
	let placed = 0;

	const showBoard = (): void => {
		session.board = ignore(simBoardOf(game.board));
	};

	const isActive = (): boolean => session.game === game && !abort.signal.aborted;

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

	game.setSpeed(session.speed);
	game.setUserInput(false);
	game.on("spawn", ({ fromHold }) => {
		if (isActive() && !fromHold && placed < locks) void playTurn();
	});
	game.on("place", () => {
		if (!isActive()) return;

		placed++;
		showBoard();

		if (placed < locks) return;

		finish();
		session.clears++;
	});

	session.abort.abort();
	session.abort = ignore(abort);
	session.count++;
	session.round = ignore(round);
	showBoard();
	session.lines = [];
	session.isDone = false;
	session.game = ignore(game);
	void playTurn();
};

export const setDrillWatchSpeed = <R>(session: DrillWatchSession<R>, speed: number): void => {
	session.speed = speed;
	session.game.setSpeed(speed);
};
