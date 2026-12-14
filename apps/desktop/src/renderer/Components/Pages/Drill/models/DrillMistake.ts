import type { BoardOverlay } from "../../../../models/Board";
import type { Block, Placement, ScriptStep } from "@tetris-trainer/game";
import type { ReactNode } from "react";

export interface KeyComparison {
	readonly yours: ReadonlyArray<ScriptStep>;
	readonly minimal: ReadonlyArray<ScriptStep>;
}

export interface DrillMistake {
	readonly kind: string;
	readonly title: ReactNode;
	readonly detail?: ReactNode;
	readonly keys?: KeyComparison;
	readonly overlays?: ReadonlyArray<BoardOverlay>;
	readonly placed: ReadonlyArray<Block> | null;
	readonly best: Placement | null;
	readonly showsBefore?: boolean;
}
