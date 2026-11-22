import { BoardSlides } from "../../../BoardSlides";
import { DrillLesson } from "../../DrillLesson";
import { targetDrill } from "../utils/targetDrill";
import { SPIN_SLIDES } from "./utils/slides";
import { SPIN_STAGES } from "./utils/stages";
import type { LessonScreenProps } from "../../../../../../models/Lesson";

const DRILL = targetDrill({ stages: SPIN_STAGES, watch: ["s-z", "l-j"] });

export function Spins(screen: LessonScreenProps) {
	return (
		<DrillLesson
			drill={DRILL}
			showNext={false}
			learn={<BoardSlides slides={SPIN_SLIDES} {...screen} />}
			{...screen}
		/>
	);
}
