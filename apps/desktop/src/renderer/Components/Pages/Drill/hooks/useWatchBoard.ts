import { useBoardView } from "../../hooks/useBoardView";
import { useSuccessFlash } from "../../hooks/useSuccessFlash";
import type { AppContext } from "../../../../models/AppContext";
import type { BoardMark, BoardOverlay } from "../../../../models/Board";
import type { DrillWatchSession } from "../utils/drillWatch";

interface WatchBoardView {
	readonly marks?: ReadonlyArray<BoardMark>;
	readonly overlays?: ReadonlyArray<BoardOverlay>;
	readonly showNext: boolean;
}

export const useWatchBoard = (
	session: Pick<DrillWatchSession<unknown>, "isDone" | "clears">,
	{ marks, overlays, showNext }: WatchBoardView,
	context: AppContext,
): void => {
	const { isDone, clears } = session;

	useBoardView(
		{ control: isDone ? "none" : "demo", marks, overlays, display: isDone ? "board" : "play", showNext },
		context,
	);
	useSuccessFlash(clears, context);
};
