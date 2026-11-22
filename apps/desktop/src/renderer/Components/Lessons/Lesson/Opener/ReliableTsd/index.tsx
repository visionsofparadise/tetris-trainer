import { FirstBagLearn } from "../FirstBagLearn";
import { FirstBagPractice } from "../FirstBagPractice";
import { FirstBagWatch } from "../FirstBagWatch";
import { RELIABLE_TSD_BUILD } from "./utils/build";
import { RELIABLE_TSD_SLIDES } from "./utils/slides";
import type { LessonScreenProps } from "../../../../../models/Lesson";

export function ReliableTsd(screen: LessonScreenProps) {
	const { id } = screen.section;

	if (id === "learn") return <FirstBagLearn build={RELIABLE_TSD_BUILD} slides={RELIABLE_TSD_SLIDES} {...screen} />;

	if (id === "watch") return <FirstBagWatch build={RELIABLE_TSD_BUILD} name={screen.lesson.title} {...screen} />;

	return <FirstBagPractice build={RELIABLE_TSD_BUILD} {...screen} />;
}
