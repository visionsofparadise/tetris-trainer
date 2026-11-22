import { OpenerLesson } from "../OpenerLesson";
import { RELIABLE_TSD_BUILD } from "./utils/build";
import { RELIABLE_TSD_SLIDES } from "./utils/slides";
import type { LessonScreenProps } from "../../../../../models/Lesson";

export function ReliableTsd(screen: LessonScreenProps) {
	return <OpenerLesson build={RELIABLE_TSD_BUILD} slides={RELIABLE_TSD_SLIDES} {...screen} />;
}
