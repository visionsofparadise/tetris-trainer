import { scope } from "opshot/react";
import { useMemo } from "react";
import { LessonBoard } from "../LessonBoard";
import { mistakeCardMarks } from "../utils/mistakeCard";
import { drillNotes } from "./utils/drillNotes";
import type { DrillSession } from "./utils/drillSession";
import type { PauseControl } from "../../../../hooks/usePause";
import type { AppContext } from "../../../../models/AppContext";
import type { BoardMark } from "../../../Play/Board";
import type { BoardOverlay } from "../../../Play/Board";

const NO_OVERLAYS: ReadonlyArray<BoardOverlay> = [];

interface PracticeBoardProps {
	readonly session: Pick<DrillSession<unknown>, "game" | "owner" | "mistake" | "clears">;
	readonly marks: ReadonlyArray<BoardMark>;
	readonly overlays?: ReadonlyArray<BoardOverlay>;
	readonly showNext: boolean;
	readonly pause: PauseControl;
	readonly context: AppContext;
}

export const PracticeBoard = scope<PracticeBoardProps>(
	({ session, marks, overlays = NO_OVERLAYS, showNext, pause, context }) => {
		const { game, owner, mistake, clears } = session;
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
