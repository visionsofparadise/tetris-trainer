import { randomSeed } from "../../Drill/utils/randomSeed";
import { emptyOpening, loadOpening, nextSeed, type WellsOpening } from "./boards";
import { callLock, type Searched } from "./judge";
import type { WellStage } from "./stages";
import type { DrillCallbacks, DrillJudgement, DrillLock, DrillRound } from "../../Drill/models/DrillCallbacks";
import type { MistakePolicy } from "../../Drill/models/MistakePolicy";
import type { WellsContext } from "../models/WellsContext";
import type { Game } from "@tetris-trainer/game";

export interface WellsState {
	readonly stage: WellStage;
	readonly seed: number;
	readonly round: number;
	readonly opening: WellsOpening;
	readonly lines: number;
	readonly mistakes: number;
	readonly search: Searched | null;
}

const roundOf = (stage: WellStage, seed: number, round: number): WellsState => ({
	stage,
	seed,
	round,
	opening: emptyOpening(seed),
	lines: 0,
	mistakes: 0,
	search: null,
});

export const startWells = (stage: WellStage, seed: number): WellsState => roundOf(stage, seed, 0);

export const replayRound = (state: WellsState): WellsState => ({ ...state, lines: 0, mistakes: 0, search: null });

const nextRound = (state: WellsState): WellsState => roundOf(state.stage, nextSeed(state.seed), state.round + 1);

export const isGoalMet = ({ stage, lines, mistakes }: WellsState): boolean => lines >= stage.lines && mistakes === 0;

export const dealWells = (state: WellsState, round: DrillRound): WellsState =>
	round === "next" ? nextRound(state) : replayRound(state);

const loadWells = (game: Game, { opening }: WellsState): void => {
	loadOpening(game, opening);
};

const judgeWells = async (
	state: WellsState,
	lock: DrillLock,
	context: WellsContext,
): Promise<DrillJudgement<WellsState>> => {
	const call = await callLock(state.stage, state.search, lock, context);

	if (!call.ok)
		return {
			ok: false,
			next: { ...state, mistakes: state.mistakes + 1, search: null },
			mistake: call.mistake,
		};

	const next = { ...state, lines: state.lines + lock.event.lines, search: call.search };
	const isMet = isGoalMet(next);

	return { ok: true, next, isRoundOver: isMet, passed: isMet ? state.stage.id : null };
};

export const wellsCallbacks = (context: WellsContext, deal = dealWells): DrillCallbacks<WellsState> => ({
	deal,
	load: loadWells,
	judge: (state, lock) => judgeWells(state, lock, context),
});

export const wellsPolicy = (start = startWells): MistakePolicy<WellsState> => ({
	restart: ({ stage }) => start(stage, randomSeed()),
	reset: ({ stage }) => start(stage, randomSeed()),
	resumes: true,
});
