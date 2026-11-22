import { OpenerLesson } from "../OpenerLesson";
import { TKI_MIRRORED_BUILD } from "./utils/build";
import { TKI_MIRRORED_SLIDES } from "./utils/slides";
import type { LessonScreenProps } from "../../../../../models/Lesson";

export function TkiMirrored(screen: LessonScreenProps) {
	return <OpenerLesson build={TKI_MIRRORED_BUILD} slides={TKI_MIRRORED_SLIDES} {...screen} />;
}
