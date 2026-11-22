import { OpenerLesson } from "../OpenerLesson";
import { PELICAN_BUILD } from "./utils/build";
import { PELICAN_SLIDES } from "./utils/slides";
import type { LessonScreenProps } from "../../../../../models/Lesson";

export function Pelican(screen: LessonScreenProps) {
	return <OpenerLesson build={PELICAN_BUILD} slides={PELICAN_SLIDES} {...screen} />;
}
