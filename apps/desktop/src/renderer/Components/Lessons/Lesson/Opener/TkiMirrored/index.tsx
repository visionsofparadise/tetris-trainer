import { OpenerLesson } from "../OpenerLesson";
import { TKI_MIRRORED } from "./utils/tkiMirrored";
import type { LessonScreenProps } from "../../../../../models/Lesson";

export function TkiMirrored(screen: LessonScreenProps) {
	return <OpenerLesson opener={TKI_MIRRORED} {...screen} />;
}
