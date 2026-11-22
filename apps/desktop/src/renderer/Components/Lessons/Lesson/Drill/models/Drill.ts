import type { DrillMistake } from "./DrillMistake";
import type { Player } from "./Player";
import type { SearchClient } from "../../../../../models/SearchClient";
import type { BoardMark } from "../../../../Play/Board";
import type { BoardOverlay } from "../../../../Play/Board";
import type { DrillLock, DrillRound } from "../utils/drillSession";
import type { WatchDeal } from "../utils/drillWatch";
import type { Game, Piece, ScriptStep, SearchState, SimBoard } from "@tetris-trainer/game";

type DrillVerdict = { readonly ok: true } | ({ readonly ok: false } & DrillMistake);

interface DrillRuling<S> {
	readonly verdict: DrillVerdict;
	readonly next: S;
}

export interface DrillStage {
	readonly id: string;
	readonly title: string;
	readonly goal: string;
	readonly onMistake: "pause" | "restart";
}

export interface JudgeContext {
	readonly player: Player;
	readonly search: SearchClient;
}

export interface DrillWords {
	readonly next: string;
	readonly resume?: string;
	readonly why: string;
}

export interface WatchRound extends Omit<WatchDeal<unknown>, "round"> {
	readonly marks: ReadonlyArray<BoardMark>;
	readonly overlays?: (board: SimBoard) => ReadonlyArray<BoardOverlay>;
	readonly narration: ReadonlyArray<string>;
}

export type DealWatch = (player: Player, search: SearchClient, round: number) => WatchRound;

export interface Drill<S, T extends DrillStage = DrillStage> {
	readonly stages: ReadonlyArray<T>;
	readonly words: DrillWords;
	readonly start: (stage: T, seed: number) => S;
	readonly stageOf: (state: S) => T;
	readonly deal: (state: S, player: Player, round: DrillRound) => { readonly game: Game; readonly state: S };
	readonly judge: (state: S, lock: DrillLock, context: JudgeContext) => DrillRuling<S> | Promise<DrillRuling<S>>;
	readonly isRoundOver: (state: S) => boolean;
	readonly isPassed: (state: S) => boolean;
	readonly progress: (state: S) => { readonly label: string; readonly value: string };
	readonly marks: (state: S) => ReadonlyArray<BoardMark>;
	readonly overlays: (state: S, board: SimBoard) => ReadonlyArray<BoardOverlay>;
	readonly describe: (state: S, player: Player) => string;
	readonly owns?: (state: S, mino: Piece) => boolean;
	readonly delegate?: (state: S, spawn: SearchState, context: JudgeContext) => Promise<ReadonlyArray<ScriptStep>>;
	readonly onContinue: "next-round" | "resume";
	readonly watch?: DealWatch;
}
