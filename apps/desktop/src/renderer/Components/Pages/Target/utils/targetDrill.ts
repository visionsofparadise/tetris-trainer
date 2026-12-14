import { placementCells, type Game } from "@tetris-trainer/game";
import { randomSeed } from "../../Drill/utils/randomSeed";
import { roundEndingJudge } from "../../Drill/utils/roundEndingJudge";
import { targetRound, type FamilyId, type TargetRound } from "./families";
import { passingMoves } from "./goal";
import { judgeLanding, playerMoves } from "./judge";
import { loadRound, roundBoard } from "./loadRound";
import { nextSeed, seeded } from "./random";
import type { Move } from "../../../../logic/search/moves";
import type { BoardMark } from "../../../../models/Board";
import type { DrillCallbacks, DrillJudgement, DrillLock, DrillRound } from "../../Drill/models/DrillCallbacks";
import type { MistakePolicy } from "../../Drill/models/MistakePolicy";
import type { Player } from "../../Drill/models/Player";
import type { ReactNode } from "react";

export interface TargetStage {
	readonly id: string;
	readonly title: string;
	readonly goal: ReactNode;
	readonly onMistake: "pause" | "restart";
	readonly families: ReadonlyArray<FamilyId>;
	readonly streak: number;
}

export interface TargetState {
	readonly stage: TargetStage;
	readonly seed: number;
	readonly round: TargetRound;
	readonly streak: number;
}

const NO_MARKS: ReadonlyArray<BoardMark> = [];

const familyOf = (stage: TargetStage, seed: number): FamilyId => seeded(seed).pick(stage.families);

const roundOf = (stage: TargetStage, seed: number): TargetRound => targetRound(familyOf(stage, seed), seed);

export const startTarget = (stage: TargetStage, seed: number): TargetState => ({
	stage,
	seed,
	round: roundOf(stage, seed),
	streak: 0,
});

export const firstTarget = (stages: ReadonlyArray<TargetStage>): TargetState => {
	const [stage] = stages;

	if (stage === undefined) throw new Error("A target lesson needs at least one stage");

	return startTarget(stage, randomSeed());
};

export const passingMove = (round: TargetRound, player: Player): Move | null =>
	passingMoves(round.goal, playerMoves(roundBoard(round), round, player))[0] ?? null;

export const roundMarks = (round: TargetRound): ReadonlyArray<BoardMark> =>
	round.goal.kind === "spot" ? [{ cells: placementCells(round.target), tone: "target" }] : NO_MARKS;

export const dealTarget = (state: TargetState, round: DrillRound): TargetState => {
	const seed = nextSeed(state.round.seed);

	return round === "next" ? { ...state, seed, round: roundOf(state.stage, seed) } : state;
};

const loadTarget = (game: Game, { round }: TargetState): void => {
	loadRound(game, round);
};

const judgeTarget = (state: TargetState, { event, before }: DrillLock, player: Player): DrillJudgement<TargetState> => {
	const { stage } = state;
	const mistake = judgeLanding(state.round, event, before.board, player);

	if (mistake !== null) return { ok: false, next: { ...state, streak: 0 }, mistake };

	const streak = state.streak + 1;

	return { ok: true, next: { ...state, streak }, isRoundOver: true, passed: streak >= stage.streak ? stage.id : null };
};

export const targetCallbacks = (player: Player): DrillCallbacks<TargetState> => ({
	deal: dealTarget,
	load: loadTarget,
	judge: roundEndingJudge((state, lock) => judgeTarget(state, lock, player)),
});

export const TARGET_POLICY: MistakePolicy<TargetState> = {
	restart: ({ stage }) => (stage.onMistake === "restart" ? startTarget(stage, randomSeed()) : null),
	reset: ({ stage }) => startTarget(stage, randomSeed()),
	resumes: false,
};
