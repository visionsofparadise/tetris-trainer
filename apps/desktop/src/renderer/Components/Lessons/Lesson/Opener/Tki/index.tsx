import { OpenerLesson } from "../OpenerLesson";
import { TKI_BUILD } from "./utils/build";
import { TKI_SLIDES } from "./utils/slides";
import type { LessonScreenProps } from "../../../../../models/Lesson";

export function Tki(screen: LessonScreenProps) {
	return <OpenerLesson build={TKI_BUILD} slides={TKI_SLIDES} {...screen} />;
}
