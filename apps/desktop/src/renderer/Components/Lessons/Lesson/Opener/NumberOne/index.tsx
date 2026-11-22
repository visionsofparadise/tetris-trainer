import { OpenerLesson } from "../OpenerLesson";
import { NUMBER_ONE } from "./utils/numberOne";
import type { LessonScreenProps } from "../../../../../models/Lesson";

export function NumberOne(screen: LessonScreenProps) {
	return <OpenerLesson opener={NUMBER_ONE} {...screen} />;
}
