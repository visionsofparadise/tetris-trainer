import { OpenerLesson } from "../OpenerLesson";
import { NUMBER_ONE_BUILD } from "./utils/build";
import { NUMBER_ONE_SLIDES } from "./utils/slides";
import type { LessonScreenProps } from "../../../../../models/Lesson";

export function NumberOne(screen: LessonScreenProps) {
	return <OpenerLesson build={NUMBER_ONE_BUILD} slides={NUMBER_ONE_SLIDES} {...screen} />;
}
