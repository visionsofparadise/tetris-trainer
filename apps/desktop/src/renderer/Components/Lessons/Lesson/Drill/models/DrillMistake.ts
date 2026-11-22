import type { BoardOverlay } from "../../../../Play/Board";
import type { Block, Placement, ScriptStep } from "@tetris-trainer/game";

export interface KeyComparison {
	readonly yours: ReadonlyArray<ScriptStep>;
	readonly minimal: ReadonlyArray<ScriptStep>;
}

export interface DrillMistake {
	readonly kind: string;
	readonly title: string;
	readonly detail?: string;
	readonly keys?: KeyComparison;
	readonly overlays?: ReadonlyArray<BoardOverlay>;
	readonly placed: ReadonlyArray<Block> | null;
	readonly best: Placement | null;
	readonly showsBefore?: boolean;
}
