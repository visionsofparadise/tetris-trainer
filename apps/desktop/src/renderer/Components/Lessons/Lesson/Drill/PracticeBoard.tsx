import { scope } from "opshot/react";
import { useMemo } from "react";
import { LessonBoard } from "../LessonBoard";
import { mistakeCardMarks } from "../utils/mistakeCard";
import { drillNotes } from "./utils/drillNotes";
import type { DrillMistake } from "./models/DrillMistake";
import type { DrillOwner } from "./utils/drillSession";
import type { PauseControl } from "../../../../hooks/usePause";
import type { AppContext } from "../../../../models/AppContext";
import type { BoardMark } from "../../../Play/Board";
import type { BoardOverlay } from "../../../Play/Board";
import type { Game } from "@tetris-trainer/game";

const NO_OVERLAYS: ReadonlyArray<BoardOverlay> = [];

interface PracticeBoardProps {
	readonly game: Game;
	readonly owner: DrillOwner;
	readonly mistake: DrillMistake | null;
	readonly clears: number;
	readonly marks: ReadonlyArray<BoardMark>;
	readonly overlays?: ReadonlyArray<BoardOverlay>;
	readonly showNext: boolean;
	readonly pause: PauseControl;
	readonly context: AppContext;
}

export const PracticeBoard = scope<PracticeBoardProps>(
	({ game, owner, mistake, clears, marks, overlays = NO_OVERLAYS, showNext, pause, context }) => {
		const { config } = context.settings;

		const notes = useMemo(() => (mistake ? drillNotes(mistake, config) : null), [mistake, config]);
		const mistakeMarks = useMemo(() => (mistake ? mistakeCardMarks(mistake) : null), [mistake]);

		return (
			<LessonBoard
				game={game}
				control={mistake ? "none" : owner}
				context={context}
				marks={mistakeMarks ?? marks}
				overlays={mistake ? (mistake.overlays ?? NO_OVERLAYS) : overlays}
				display={mistake ? "board" : "play"}
				pause={pause}
				showNext={showNext}
				clears={clears}
				notes={notes}
			/>
		);
	},
);
