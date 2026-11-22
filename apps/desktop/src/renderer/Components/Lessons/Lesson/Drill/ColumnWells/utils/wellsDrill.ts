import { LIVE_BUDGET, type ScriptStep, type SearchState } from "@tetris-trainer/game";
import { randomSeed } from "../../utils/randomSeed";
import { nextSeed, openingFor, openingGame, type WellsOpening } from "./boards";
import { callLock, type Searched } from "./judge";
import { chooseMove, choiceKeys } from "./policy";
import { goalOf, moverOf, wellsRules } from "./rules";
import type { WellStage } from "./stages";
import type { DrillCallbacks, DrillDeal, DrillJudgement, DrillLock, DrillRound } from "../../models/DrillCallbacks";
import type { MistakePolicy } from "../../models/MistakePolicy";
import type { Player } from "../../models/Player";
import type { WellsContext } from "../models/WellsContext";

export interface WellsState {
	readonly stage: WellStage;
	readonly seed: number;
	readonly round: number;
	readonly opening: WellsOpening;
	readonly lines: number;
	readonly mistakes: number;
	readonly converted: number;
	readonly search: Searched | null;
}

const roundOf = (stage: WellStage, seed: number, round: number, converted: number): WellsState => ({
	stage,
	seed,
	round,
	opening: openingFor(stage, seed),
	lines: 0,
	mistakes: 0,
	converted,
	search: null,
});

export const startWells = (stage: WellStage, seed: number): WellsState => roundOf(stage, seed, 0, 0);

export const replayRound = (state: WellsState): WellsState => ({ ...state, lines: 0, mistakes: 0, search: null });

const nextRound = (state: WellsState): WellsState =>
	roundOf(state.stage, nextSeed(state.seed), state.round + 1, state.converted);

export const isGoalMet = ({ stage, lines, mistakes }: WellsState, ready: boolean): boolean => {
	if (stage.lines === null) return ready;

	return lines >= stage.lines && (stage.onMistake === "pause" || mistakes === 0);
};

export const dealWells = (state: WellsState, player: Player, round: DrillRound): DrillDeal<WellsState> => {
	const next = round === "next" ? nextRound(state) : replayRound(state);

	return { game: openingGame(next.opening, player.handling), state: next };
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
			next: { ...state, mistakes: state.mistakes + 1, search: call.search },
			mistake: call.mistake,
		};

	const counted = { ...state, lines: state.lines + lock.event.lines, search: call.search };
	const isMet = isGoalMet(counted, call.ready);

	return {
		ok: true,
		next: { ...counted, converted: counted.converted + (isMet ? 1 : 0) },
		isRoundOver: isMet,
		passed: isMet ? state.stage.id : null,
	};
};

const delegateKeys = async (
	state: WellsState,
	spawn: SearchState,
	{ player, search }: WellsContext,
): Promise<ReadonlyArray<ScriptStep>> => {
	const { stage } = state;
	const rules = wellsRules(stage, player.allow180, spawn.board);
	const mover = moverOf(player);
	const known = state.search?.state === spawn ? state.search.result : null;
	const before = known ?? (await search.quadReady(spawn, goalOf(stage), rules, mover, LIVE_BUDGET));

	return choiceKeys(chooseMove(spawn, before, stage, rules, mover, false));
};

export const wellsCallbacks = (context: WellsContext, deal = dealWells): DrillCallbacks<WellsState> => ({
	deal: (state, round) => deal(state, context.player, round),
	judge: (state, lock) => judgeWells(state, lock, context),
	owns: ({ stage }, mino) => stage.owned.includes(mino),
	delegate: (state, spawn) => delegateKeys(state, spawn, context),
});

export const wellsPolicy = (start = startWells): MistakePolicy<WellsState> => ({
	restart: ({ stage }) => (stage.onMistake === "restart" ? start(stage, randomSeed()) : null),
	resumes: true,
});
