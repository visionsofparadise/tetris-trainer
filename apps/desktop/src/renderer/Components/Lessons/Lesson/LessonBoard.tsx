import { Board, type BoardProps } from "../../Play/Board";
import { BoardNotes } from "./BoardNotes";
import { SuccessFlash } from "./SuccessFlash";
import type { BoardNote } from "./BoardNotes";

interface LessonBoardProps extends BoardProps {
	readonly clears: number;
	readonly notes?: ReadonlyArray<BoardNote> | null;
}

export function LessonBoard({ clears, notes, children, ...area }: LessonBoardProps) {
	return (
		<Board {...area}>
			{children}
			{notes && <BoardNotes notes={notes} />}
			{clears > 0 && <SuccessFlash key={clears} />}
		</Board>
	);
}
