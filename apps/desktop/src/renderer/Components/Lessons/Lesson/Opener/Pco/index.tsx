import { OpenerLesson } from "../OpenerLesson";
import { PCO } from "./utils/pco";
import type { LessonScreenProps } from "../../../../../models/Lesson";

export function Pco(screen: LessonScreenProps) {
	return <OpenerLesson opener={PCO} {...screen} />;
}
