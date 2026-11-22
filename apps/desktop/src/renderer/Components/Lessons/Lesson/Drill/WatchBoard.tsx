import { scope } from "opshot/react";
import { LessonBoard } from "../LessonBoard";
import type { DrillWatchSession } from "./utils/drillWatch";
import type { PauseControl } from "../../../../hooks/usePause";
import type { AppContext } from "../../../../models/AppContext";
import type { BoardMark } from "../../../Play/Board";
import type { BoardOverlay } from "../../../Play/Board";

interface WatchBoardProps {
	readonly session: Pick<DrillWatchSession<unknown>, "game" | "isDone" | "clears">;
	readonly marks?: ReadonlyArray<BoardMark>;
	readonly overlays?: ReadonlyArray<BoardOverlay>;
	readonly showNext: boolean;
	readonly pause: PauseControl;
	readonly context: AppContext;
}

export const WatchBoard = scope<WatchBoardProps>(({ session, marks, overlays, showNext, pause, context }) => {
	const { game, isDone, clears } = session;

	return (
		<LessonBoard
			game={game}
			control={isDone ? "none" : "demo"}
			context={context}
			marks={marks}
			overlays={overlays}
			display={isDone ? "board" : "play"}
			pause={pause}
			showNext={showNext}
			clears={clears}
		/>
	);
});
