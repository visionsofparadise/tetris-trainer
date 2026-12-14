import { ignore } from "opshot";
import { bestFinish, dealRound, finishSearchOf, holdMistake, lockMistake, NO_FILL } from "./finish";
import { loadOrder } from "./openerScript";
import { dealOrder, pickCategory, type Category, type OrderFilter } from "./orders";
import {
	isComplete,
	judge,
	plan,
	startState,
	type Mistake,
	type MistakeKind,
	type Move,
	type PlanState,
} from "./planner";
import type { SearchResult } from "../../../../logic/search/searchState";
import type { Build } from "../models/Build";
import type { Block, Game, GameSnapshot, Handling, Piece } from "@tetris-trainer/game";

type Phase = "build" | "finish";

interface Checkpoint {
	readonly snapshot: GameSnapshot;
	readonly state: PlanState;
	readonly phase: Phase;
	readonly locks: number;
	readonly finish: SearchResult | null;
}

type PracticeStatus = "playing" | "mistake";

export type PracticeMistakeKind = MistakeKind | "possible" | "top-out";

export interface PracticeMistake extends Omit<Mistake, "kind"> {
	readonly kind: PracticeMistakeKind;
	readonly placed: ReadonlyArray<Block> | "hold" | null;
}

export interface PracticeSession {
	game: Game;
	filter: OrderFilter;
	order: Array<Piece>;
	isFillable: boolean;
	state: PlanState;
	phase: Phase;
	locks: number;
	finish: SearchResult | null;
	start: Checkpoint;
	checkpoint: Checkpoint;
	status: PracticeStatus;
	mistake: PracticeMistake | null;
	clears: number;
	unsubscribe: () => void;
}

const NOTHING_TO_UNSUBSCRIBE = (): void => {};

type Progress = Pick<PracticeSession, "state" | "phase" | "locks" | "finish">;

const FIRST: Omit<Progress, "state"> = { phase: "build", locks: 0, finish: null };

const checkpointOf = (game: Game, { state, phase, locks, finish }: Progress): Checkpoint =>
	ignore({ snapshot: game.snapshot(), state, phase, locks, finish });

export const initialPractice = (build: Build, game: Game): PracticeSession => {
	const order = dealOrder(build, pickCategory("no-hold"));
	const start = checkpointOf(game, { state: startState(order), ...FIRST });

	return {
		game: ignore(game),
		filter: "no-hold",
		order,
		isFillable: true,
		state: start.state,
		...FIRST,
		start,
		checkpoint: start,
		status: "playing",
		mistake: null,
		clears: 0,
		unsubscribe: ignore(NOTHING_TO_UNSUBSCRIBE),
	};
};

const fail = (session: PracticeSession, mistake: PracticeMistake): void => {
	session.game.pause();
	session.status = "mistake";
	session.mistake = ignore(mistake);
};

const clear = (session: PracticeSession, build: Build, handling: Handling): void => {
	session.game.pause();
	session.clears++;
	dealPractice(session, build, handling);
};

export const dealPractice = (
	session: PracticeSession,
	build: Build,
	handling: Handling,
	category: Category = pickCategory(session.filter),
): void => {
	const { game } = session;
	const { order, pieces, isFillable } = dealRound(build, category, handling);

	session.unsubscribe();
	loadOrder(game, pieces);

	const start = checkpointOf(game, { state: startState(order), ...FIRST });

	const isActive = (): boolean => session.status === "playing";

	const startFinish = (): void => {
		session.phase = "finish";
		session.finish = ignore(finishSearchOf(game, handling));
	};

	const failNoFill = (placed: PracticeMistake["placed"]): void =>
		fail(session, { kind: "impossible", detail: NO_FILL, best: null, placed });

	const respond = (move: Move, placed: PracticeMistake["placed"]): void => {
		const verdict = judge(build, session.state, move);

		if (!verdict.ok) {
			fail(session, { kind: verdict.kind, detail: verdict.detail, best: verdict.best, placed });

			return;
		}

		session.state = verdict.next;

		if (!isComplete(build, verdict.next)) return;

		if (build.finish) startFinish();
		else clear(session, build, handling);
	};

	const judgeFinish = (cells: ReadonlyArray<Block>, isPerfectClear: boolean): void => {
		if (isPerfectClear) {
			clear(session, build, handling);

			return;
		}

		if (session.finish?.kind === "beyond") {
			failNoFill(cells);

			return;
		}

		const finish = finishSearchOf(game, handling);

		if (finish.kind === "beyond") {
			fail(session, { ...lockMistake(session.finish), placed: cells });

			return;
		}

		session.finish = ignore(finish);
	};

	const judgeFinishHold = (): void => {
		if (session.finish?.kind === "beyond") {
			failNoFill("hold");

			return;
		}

		const finish = finishSearchOf(game, handling);

		if (finish.kind === "beyond") {
			fail(session, { ...holdMistake(session.finish), placed: "hold" });

			return;
		}

		session.finish = ignore(finish);
	};

	const offPlace = game.on("place", ({ placement, cells, isPerfectClear }) => {
		if (!isActive()) return;

		session.locks++;

		if (session.phase === "finish") judgeFinish(cells, isPerfectClear);
		else respond({ kind: "place", placement }, cells);
	});
	const offHold = game.on("hold", () => {
		if (!isActive()) return;

		if (session.phase === "finish") judgeFinishHold();
		else respond({ kind: "hold" }, "hold");
	});
	const offSpawn = game.on("spawn", () => {
		if (isActive()) session.checkpoint = checkpointOf(game, session);
	});
	const offTopout = game.on("topout", () => {
		if (isActive()) fail(session, { kind: "top-out", placed: null, best: null });
	});

	session.order = order;
	session.isFillable = isFillable;
	session.state = start.state;
	session.phase = start.phase;
	session.locks = start.locks;
	session.finish = start.finish;
	session.start = start;
	session.checkpoint = start;
	session.status = "playing";
	session.mistake = null;
	session.unsubscribe = ignore(() => {
		offPlace();
		offHold();
		offSpawn();
		offTopout();
	});
	game.resume();
};

export const stopPractice = (session: PracticeSession): void => {
	session.unsubscribe();
	session.unsubscribe = ignore(NOTHING_TO_UNSUBSCRIBE);
	session.game.pause();
};

const resumeFrom = (session: PracticeSession, checkpoint: Checkpoint): void => {
	session.game.restore(checkpoint.snapshot);
	session.state = checkpoint.state;
	session.phase = checkpoint.phase;
	session.locks = checkpoint.locks;
	session.finish = checkpoint.finish;
	session.checkpoint = checkpoint;
	session.status = "playing";
	session.mistake = null;
	session.game.resume();
};

export const setPracticeFilter = (
	session: PracticeSession,
	build: Build,
	handling: Handling,
	filter: OrderFilter,
): void => {
	session.filter = filter;
	dealPractice(session, build, handling);
};

export const retryMistake = (session: PracticeSession): void => resumeFrom(session, session.checkpoint);

export const restartOrder = (session: PracticeSession): void => resumeFrom(session, session.start);

export const declareImpossible = (session: PracticeSession, build: Build, handling: Handling): void => {
	if (session.status !== "playing") return;

	const isFinish = session.phase === "finish";
	const hasNoFill = isFinish ? session.finish?.kind === "beyond" : !session.isFillable;

	if (plan(build, startState(session.order)) === null || hasNoFill) {
		clear(session, build, handling);

		return;
	}

	const best = isFinish ? bestFinish(session.finish) : (plan(build, session.state)?.[0] ?? null);

	fail(session, { kind: "possible", placed: null, best });
};
