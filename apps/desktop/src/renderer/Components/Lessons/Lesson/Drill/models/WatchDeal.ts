import type { Game, ScriptStep, SearchState } from "@tetris-trainer/game";

export interface WatchTurn {
	readonly steps: ReadonlyArray<ScriptStep>;
	readonly line: string | null;
}

export interface WatchDeal<R> {
	readonly round: R;
	readonly game: Game;
	readonly locks: number;
	readonly play: (spawn: SearchState, signal: AbortSignal) => Promise<WatchTurn>;
}
