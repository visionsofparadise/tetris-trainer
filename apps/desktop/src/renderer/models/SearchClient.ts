import type { FitResult } from "../logic/search/fit";
import type { MoveRules } from "../logic/search/moves";
import type { Mover } from "../logic/search/moves";
import type { QuadGoal } from "../logic/search/quad";
import type { SearchBudget, SearchResult, SearchState } from "../logic/search/searchState";
import type { SimBoard } from "../logic/search/sim/simBoard";
import type { Piece } from "@tetris-trainer/game";

export interface SearchClient {
	readonly quadReady: (
		state: SearchState,
		goal: QuadGoal,
		rules: MoveRules,
		mover: Mover,
		budget: SearchBudget,
	) => Promise<SearchResult>;
	readonly fitAfter: (
		board: SimBoard,
		mino: Piece,
		pieces: ReadonlyArray<Piece>,
		rules: MoveRules,
		mover: Mover,
	) => Promise<Array<FitResult>>;
}
