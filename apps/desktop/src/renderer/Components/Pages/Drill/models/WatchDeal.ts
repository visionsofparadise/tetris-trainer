import type { SearchState } from "../../../../logic/search/searchState";
import type { Game, ScriptStep } from "@tetris-trainer/game";
import type { ReactNode } from "react";

export interface WatchTurn {
	readonly steps: ReadonlyArray<ScriptStep>;
	readonly line: ReactNode;
}

export interface WatchDeal<R> {
	readonly round: R;
	readonly load: (game: Game) => void;
	readonly locks: number;
	readonly play: (spawn: SearchState, signal: AbortSignal) => Promise<WatchTurn>;
}
