import {
	isPiece,
	type Game,
	type GameSnapshot,
	type Mino,
	type Piece,
	type PlaceEvent,
	type ScriptStep,
	type SearchState,
	type SimBoard,
} from "@tetris-trainer/game";
import { ignore } from "opshot";
import { pausedGame } from "./pausedGame";
import { searchStateOf } from "./searchStateOf";
import type { DrillMistake } from "../models/DrillMistake";

export type DrillRound = "same" | "next";

export type DrillOwner = "user" | "demo";

export interface DrillLock {
	readonly event: PlaceEvent;
	readonly before: SearchState;
	readonly after: SearchState;
}

interface DrillDeal<S> {
	readonly game: Game;
	readonly state: S;
}

export type DrillJudgement<S> =
	| { readonly ok: true; readonly next: S; readonly isRoundOver: boolean; readonly passed: string | null }
	| { readonly ok: false; readonly next: S; readonly mistake: DrillMistake };

export interface DrillCallbacks<S> {
	readonly deal: (state: S, round: DrillRound) => DrillDeal<S>;
	readonly judge: (state: S, lock: DrillLock) => DrillJudgement<S> | Promise<DrillJudgement<S>>;
	readonly owns?: (state: S, mino: Piece) => boolean;
	readonly delegate?: (state: S, spawn: SearchState) => Promise<ReadonlyArray<ScriptStep>>;
}

interface LockRecord<S> {
	readonly checkpoint: GameSnapshot;
	readonly placed: GameSnapshot;
	readonly before: SearchState;
	readonly stateBefore: S;
}

interface PlayPoint<S> {
	readonly snapshot: GameSnapshot;
	readonly before: SearchState;
	readonly state: S;
}

interface JudgeQueue<S> {
	readonly game: Game;
	tail: Promise<void>;
	before: SearchState;
	last: LockRecord<S> | null;
	spawning: DrillLock | null;
	toppedOut: DrillLock | null;
	claim: object | null;
}

interface Recovery<S> {
	readonly retry: PlayPoint<S>;
	readonly resume: PlayPoint<S> | null;
}

export interface DrillSession<S> {
	game: Game;
	state: S;
	checkpoint: GameSnapshot;
	status: "playing" | "mistake";
	mistake: DrillMistake | null;
	clears: number;
	passed: ReadonlyArray<string>;
	board: SimBoard;
	pending: number;
	owner: DrillOwner;
	queue: JudgeQueue<S>;
	recovery: Recovery<S> | null;
}

interface CapturedLock<S> extends DrillLock {
	readonly record: Omit<LockRecord<S>, "stateBefore">;
}

const TOP_OUT: DrillMistake = { kind: "top-out", title: "Top out", placed: null, best: null };

const queueOn = <S>(game: Game, before: SearchState): JudgeQueue<S> => ({
	game,
	tail: Promise.resolve(),
	before,
	last: null,
	spawning: null,
	toppedOut: null,
	claim: null,
});

export const createDrillSession = <S>(state: S): DrillSession<S> => {
	const game = pausedGame();
	const before = searchStateOf(game);

	return {
		game: ignore(game),
		state: ignore(state),
		checkpoint: ignore(game.snapshot()),
		status: "playing",
		mistake: null,
		clears: 0,
		passed: [],
		board: ignore(before.board),
		pending: 0,
		owner: "user",
		queue: ignore(queueOn(game, before)),
		recovery: null,
	};
};

const isCurrent = <S>(session: DrillSession<S>, queue: JudgeQueue<S>): boolean =>
	session.status === "playing" && session.queue === queue;

const isOwned = <S>(callbacks: DrillCallbacks<S>, state: S, mino: Mino): boolean =>
	isPiece(mino) && callbacks.delegate !== undefined && callbacks.owns?.(state, mino) === true;

const enqueue = <S>(queue: JudgeQueue<S>, job: () => void | Promise<void>): void => {
	queue.tail = queue.tail.then(job).catch((error: unknown) => {
		console.error("A queued drill step failed", error);
	});
};

const fail = <S>(session: DrillSession<S>, mistake: DrillMistake, recovery: Recovery<S>): void => {
	session.game.pause();
	session.status = "mistake";
	session.mistake = ignore(mistake);
	session.recovery = ignore(recovery);
	session.pending = 0;
};

const handBack = <S>(session: DrillSession<S>): void => {
	session.owner = "user";
	session.game.setUserInput(true);
};

const isClaimed = <S>(session: DrillSession<S>, queue: JudgeQueue<S>, claim: object): boolean =>
	isCurrent(session, queue) && queue.claim === claim;

const delegateTurn = async <S>(
	session: DrillSession<S>,
	queue: JudgeQueue<S>,
	claim: object,
	spawned: GameSnapshot,
	play: () => Promise<ReadonlyArray<ScriptStep>>,
): Promise<void> => {
	try {
		await queue.tail;

		if (!isClaimed(session, queue, claim)) return;

		const keys = await play();

		if (!isClaimed(session, queue, claim)) return;

		queue.game.restore(spawned);
		queue.game.input(keys);
	} catch (error) {
		console.error("The drill could not play its piece, so the player plays it", error);

		if (isClaimed(session, queue, claim)) handBack(session);
	}

	if (isClaimed(session, queue, claim)) queue.game.resume();
};

const claimTurn = <S>(session: DrillSession<S>, callbacks: DrillCallbacks<S>): void => {
	const { game, queue, state } = session;
	const { delegate } = callbacks;

	if (!delegate || !isOwned(callbacks, state, game.falling.mino)) {
		if (session.owner === "demo") handBack(session);

		return;
	}

	const spawn = searchStateOf(game);
	const claim = {};

	queue.claim = claim;
	game.pause();
	game.setUserInput(false);
	session.owner = "demo";
	void delegateTurn(session, queue, claim, game.snapshot(), () => delegate(session.state, spawn));
};

const playFrom = <S>(
	session: DrillSession<S>,
	callbacks: DrillCallbacks<S>,
	{ snapshot, before, state }: PlayPoint<S>,
): void => {
	const { game } = session;

	session.state = ignore(state);
	session.checkpoint = ignore(snapshot);
	session.status = "playing";
	session.mistake = null;
	session.recovery = null;
	session.pending = 0;
	session.board = ignore(before.board);
	session.queue = ignore(queueOn(game, before));
	handBack(session);
	game.resume();
	claimTurn(session, callbacks);
};

const judged = async <S>(callbacks: DrillCallbacks<S>, state: S, lock: DrillLock): Promise<DrillJudgement<S>> => {
	try {
		return await callbacks.judge(state, lock);
	} catch (error) {
		console.error("A drill judgement failed, so the lock passes", error);

		return { ok: true, next: state, isRoundOver: false, passed: null };
	}
};

const judgeLock = async <S>(
	session: DrillSession<S>,
	callbacks: DrillCallbacks<S>,
	queue: JudgeQueue<S>,
	captured: CapturedLock<S>,
): Promise<void> => {
	const { record, ...lock } = captured;

	if (!isCurrent(session, queue)) return;

	const stateBefore = session.state;
	const judgement = await judged(callbacks, stateBefore, lock);

	if (!isCurrent(session, queue)) return;

	const { next } = judgement;

	queue.last = { ...record, stateBefore };
	session.pending--;
	session.state = ignore(next);

	if (!judgement.ok) {
		const { mistake } = judgement;

		queue.game.restore(mistake.showsBefore === true ? record.checkpoint : record.placed);
		fail(session, mistake, {
			retry: { snapshot: record.checkpoint, before: record.before, state: next },
			resume: queue.toppedOut === captured ? null : { snapshot: record.placed, before: lock.after, state: next },
		});

		return;
	}

	const { passed, isRoundOver } = judgement;

	if (passed !== null && !session.passed.includes(passed)) session.passed = [...session.passed, passed];

	if (isRoundOver) {
		queue.game.pause();
		session.clears++;
		dealDrill(session, callbacks, "next");
	}
};

const capture = <S>(session: DrillSession<S>, callbacks: DrillCallbacks<S>, event: PlaceEvent): void => {
	const { game, queue, checkpoint } = session;
	const after = searchStateOf(game);
	const lock: CapturedLock<S> = {
		event,
		before: queue.before,
		after,
		record: { checkpoint, placed: game.snapshot(), before: queue.before },
	};

	queue.before = after;
	queue.spawning = lock;
	session.board = ignore(after.board);
	enqueue(queue, () => judgeLock(session, callbacks, queue, lock));
	session.pending++;
};

const topOut = <S>(session: DrillSession<S>): void => {
	const { game, queue } = session;

	game.pause();
	queue.toppedOut = queue.spawning;
	enqueue(queue, () => {
		if (!isCurrent(session, queue)) return;

		const { last } = queue;
		const retry: PlayPoint<S> = last
			? { snapshot: last.checkpoint, before: last.before, state: last.stateBefore }
			: { snapshot: session.checkpoint, before: queue.before, state: session.state };

		fail(session, TOP_OUT, { retry, resume: null });
	});
};

export const dealDrill = <S>(session: DrillSession<S>, callbacks: DrillCallbacks<S>, round: DrillRound): void => {
	const { game, state } = callbacks.deal(session.state, round);

	const isActive = (): boolean => session.status === "playing" && session.game === game;

	game.on("spawn", ({ fromHold }) => {
		if (!isActive()) return;

		session.queue.spawning = null;

		if (!fromHold) session.checkpoint = ignore(game.snapshot());

		claimTurn(session, callbacks);
	});
	game.on("place", (event) => {
		if (isActive()) capture(session, callbacks, event);
	});
	game.on("topout", () => {
		if (isActive()) topOut(session);
	});

	session.game = ignore(game);
	playFrom(session, callbacks, { snapshot: game.snapshot(), before: searchStateOf(game), state });
};

export const startDrill = <S>(session: DrillSession<S>, callbacks: DrillCallbacks<S>, state: S): void => {
	session.state = ignore(state);
	dealDrill(session, callbacks, "same");
};

const restoreTo = <S>(session: DrillSession<S>, callbacks: DrillCallbacks<S>, point: PlayPoint<S>): void => {
	session.game.restore(point.snapshot);
	playFrom(session, callbacks, point);
};

export const retryMistake = <S>(session: DrillSession<S>, callbacks: DrillCallbacks<S>): void => {
	const { recovery } = session;

	if (recovery) restoreTo(session, callbacks, recovery.retry);
};

export const hasResume = <S>(session: DrillSession<S>): boolean => (session.recovery?.resume ?? null) !== null;

export const resumeDrill = <S>(session: DrillSession<S>, callbacks: DrillCallbacks<S>): boolean => {
	const resume = session.recovery?.resume ?? null;

	if (resume === null) return false;

	restoreTo(session, callbacks, resume);

	return true;
};

export const restartPiece = <S>(session: DrillSession<S>, callbacks: DrillCallbacks<S>): void => {
	const { game, queue } = session;

	if (game.isOver) return;

	game.restore(session.checkpoint);
	queue.claim = null;
	session.board = ignore(queue.before.board);
	handBack(session);
	game.resume();
	claimTurn(session, callbacks);
};

export const stopDrill = <S>(session: DrillSession<S>): void => {
	const { game, queue } = session;

	game.pause();
	session.queue = ignore(queueOn(game, queue.before));
};
