import { OpenerLesson } from "../OpenerLesson";
import { TKI } from "./utils/tki";
import type { LessonScreenProps } from "../../../../../models/Lesson";

export function Tki(screen: LessonScreenProps) {
	return <OpenerLesson opener={TKI} {...screen} />;
}
