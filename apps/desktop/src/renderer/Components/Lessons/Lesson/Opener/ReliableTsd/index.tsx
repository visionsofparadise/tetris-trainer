import { OpenerLesson } from "../OpenerLesson";
import { RELIABLE_TSD } from "./utils/reliableTsd";
import type { LessonScreenProps } from "../../../../../models/Lesson";

export function ReliableTsd(screen: LessonScreenProps) {
	return <OpenerLesson opener={RELIABLE_TSD} {...screen} />;
}
