import { BoardNotes } from "../../Board/BoardNotes";
import { PlayArea, type PlayAreaProps } from "../../Board/PlayArea";
import { SuccessFlash } from "../../Board/SuccessFlash";
import type { BoardNote } from "../../../models/BoardNote";

interface LessonBoardProps extends PlayAreaProps {
	readonly clears: number;
	readonly notes?: ReadonlyArray<BoardNote> | null;
}

export function LessonBoard({ clears, notes, children, ...area }: LessonBoardProps) {
	return (
		<PlayArea {...area}>
			{children}
			{notes && <BoardNotes notes={notes} />}
			{clears > 0 && <SuccessFlash key={clears} />}
		</PlayArea>
	);
}
