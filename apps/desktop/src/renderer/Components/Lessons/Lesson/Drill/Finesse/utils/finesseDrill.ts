import { samePlacement, type Game, type PieceTarget } from "@tetris-trainer/game";
import { loadGame } from "../../utils/loadGame";
import { randomSeed } from "../../utils/randomSeed";
import { findFault, wrongSpot, type Attempt } from "./faults";
import { pick } from "./pick";
import { currentPiece, isFinessePassed, isPerPiece, type FinesseRecord } from "./progress";
import { finesseStage, type FinesseStageId } from "./stages";
import { FINESSE_TARGETS, pieceSetup, targetPlacement } from "./targets";
import type { Player } from "../../models/Player";
import type { MistakePolicy } from "../../utils/drillRecovery";
import type { DrillCallbacks, DrillJudgement, DrillLock, DrillRound } from "../../utils/drillSession";

export interface FinesseState extends FinesseRecord {
	readonly target: PieceTarget;
	readonly seed: number;
}

const MODULUS = 2147483647;

const MULTIPLIER = 16807;

const nextSeed = (seed: number): number => (seed * MULTIPLIER) % MODULUS;

const draw = (state: Omit<FinesseState, "target">): FinesseState => {
	const seed = nextSeed(state.seed);
	const mino = currentPiece(state);
	const pool = isPerPiece(state.stage) ? FINESSE_TARGETS.filter((target) => target.mino === mino) : FINESSE_TARGETS;

	return { ...state, seed, target: pick(pool, seed / MODULUS) };
};

export const startFinesse = (stage: FinesseStageId, seed: number): FinesseState => draw({ stage, seed, results: [] });

export const dealFinesse = (
	state: FinesseState,
	player: Player,
	round: DrillRound,
): { readonly game: Game; readonly state: FinesseState } => {
	const next = round === "next" ? draw(state) : state;

	return { game: loadGame(pieceSetup(next.target.mino), player.handling, next.stage === "gravity"), state: next };
};

export const judgeFinesse = (
	state: FinesseState,
	{ event: { placement, cells, inputs } }: DrillLock,
	player: Player,
): DrillJudgement<FinesseState> => {
	const { target, stage } = state;
	const attempt: Attempt = { target, orientation: placement.orientation, presses: inputs };
	const fault = !samePlacement(placement, targetPlacement(target))
		? wrongSpot(attempt, player)
		: stage === "cells"
			? null
			: findFault(attempt, player);
	const next: FinesseState = {
		...state,
		results: [...state.results, { mino: target.mino, ok: fault === null }],
	};

	if (fault === null) return { ok: true, next, isRoundOver: true, passed: isFinessePassed(next) ? stage : null };

	return { ok: false, next, mistake: { ...fault, placed: cells, best: targetPlacement(target) } };
};

export const finesseCallbacks = (player: Player): DrillCallbacks<FinesseState> => ({
	deal: (state, round) => dealFinesse(state, player, round),
	judge: (state, lock) => judgeFinesse(state, lock, player),
});

export const FINESSE_POLICY: MistakePolicy<FinesseState> = {
	restart: ({ stage }) => (finesseStage(stage).onMistake === "restart" ? startFinesse(stage, randomSeed()) : null),
	resumes: false,
};
