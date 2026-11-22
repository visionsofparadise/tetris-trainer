import { BoardSlides } from "../../BoardSlides";
import { DrillLesson } from "../DrillLesson";
import { withDevBoard } from "./utils/devBoards";
import { WELLS_SLIDES } from "./utils/slides";
import { WELLS_DRILL } from "./utils/wellsDrill";
import type { LessonScreenProps } from "../../../../../models/Lesson";

const DRILL = import.meta.env.DEV
	? withDevBoard(WELLS_DRILL, new URLSearchParams(window.location.search).get("board"))
	: WELLS_DRILL;

export function ColumnWells(screen: LessonScreenProps) {
	return (
		<DrillLesson
			drill={DRILL}
			showNext={true}
			learn={<BoardSlides slides={WELLS_SLIDES} {...screen} />}
			{...screen}
		/>
	);
}
