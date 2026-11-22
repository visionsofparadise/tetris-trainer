import { OpenerLesson } from "../OpenerLesson";
import { PELICAN } from "./utils/pelican";
import type { LessonScreenProps } from "../../../../../models/Lesson";

export function Pelican(screen: LessonScreenProps) {
	return <OpenerLesson opener={PELICAN} {...screen} />;
}
