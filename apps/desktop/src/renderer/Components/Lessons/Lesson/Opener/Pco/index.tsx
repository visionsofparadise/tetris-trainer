import { OpenerLesson } from "../OpenerLesson";
import { PCO_BUILD } from "./utils/build";
import { PCO_SLIDES } from "./utils/slides";
import type { LessonScreenProps } from "../../../../../models/Lesson";

export function Pco(screen: LessonScreenProps) {
	return <OpenerLesson build={PCO_BUILD} slides={PCO_SLIDES} {...screen} />;
}
