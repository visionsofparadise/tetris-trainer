import { BoardSlides } from "../../../BoardSlides";
import { DrillLesson } from "../../DrillLesson";
import { targetDrill } from "../utils/targetDrill";
import { T_SPIN_SLIDES } from "./utils/slides";
import { T_SPIN_STAGES } from "./utils/stages";
import type { LessonScreenProps } from "../../../../../../models/Lesson";

const DRILL = targetDrill({ stages: T_SPIN_STAGES, watch: ["tsd", "tss", "mini", "tst"] });

export function TSpins(screen: LessonScreenProps) {
	return (
		<DrillLesson
			drill={DRILL}
			showNext={false}
			learn={<BoardSlides slides={T_SPIN_SLIDES} {...screen} />}
			{...screen}
		/>
	);
}
