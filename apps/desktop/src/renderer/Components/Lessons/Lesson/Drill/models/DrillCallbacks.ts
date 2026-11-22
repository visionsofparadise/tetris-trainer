import type { DrillMistake } from "./DrillMistake";
import type { Game, Piece, PlaceEvent, ScriptStep, SearchState } from "@tetris-trainer/game";

export type DrillRound = "same" | "next";

export interface DrillLock {
	readonly event: PlaceEvent;
	readonly before: SearchState;
	readonly after: SearchState;
}

export interface DrillDeal<S> {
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
