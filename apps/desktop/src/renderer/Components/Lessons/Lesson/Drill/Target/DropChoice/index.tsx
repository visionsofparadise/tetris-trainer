import { BoardSlides } from "../../../BoardSlides";
import { DrillLesson } from "../../DrillLesson";
import { targetDrill } from "../utils/targetDrill";
import { DROP_SLIDES } from "./utils/slides";
import { DROP_STAGES } from "./utils/stages";
import type { LessonScreenProps } from "../../../../../../models/Lesson";

const DRILL = targetDrill({ stages: DROP_STAGES, watch: ["hard-drop", "tuck"] });

export function DropChoice(screen: LessonScreenProps) {
	return (
		<DrillLesson
			drill={DRILL}
			showNext={false}
			learn={<BoardSlides slides={DROP_SLIDES} {...screen} />}
			{...screen}
		/>
	);
}
