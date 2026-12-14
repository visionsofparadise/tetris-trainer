import { useMemo } from "react";
import { useBoardView } from "../../hooks/useBoardView";
import { useSuccessFlash } from "../../hooks/useSuccessFlash";
import { mistakeCardMarks } from "../../utils/mistakeCard";
import { drillNotes } from "../utils/drillNotes";
import type { AppContext } from "../../../../models/AppContext";
import type { BoardMark, BoardNote, BoardOverlay } from "../../../../models/Board";
import type { DrillSession } from "../utils/drillSession";

const NO_NOTES: ReadonlyArray<BoardNote> = [];

const NO_OVERLAYS: ReadonlyArray<BoardOverlay> = [];

interface PracticeBoardView {
	readonly marks: ReadonlyArray<BoardMark>;
	readonly overlays?: ReadonlyArray<BoardOverlay>;
	readonly showNext: boolean;
}

export const usePracticeBoard = (
	session: Pick<DrillSession<unknown>, "owner" | "mistake" | "clears">,
	{ marks, overlays = NO_OVERLAYS, showNext }: PracticeBoardView,
	context: AppContext,
): void => {
	const { owner, mistake, clears } = session;
	const { config } = context.settings;

	const notes = useMemo(() => (mistake ? drillNotes(mistake, config) : NO_NOTES), [mistake, config]);
	const mistakeMarks = useMemo(() => (mistake ? mistakeCardMarks(mistake) : null), [mistake]);

	useBoardView(
		{
			control: mistake ? "none" : owner,
			marks: mistakeMarks ?? marks,
			overlays: mistake ? (mistake.overlays ?? NO_OVERLAYS) : overlays,
			display: mistake ? "board" : "play",
			showNext,
			notes,
		},
		context,
	);
	useSuccessFlash(clears, context);
};
