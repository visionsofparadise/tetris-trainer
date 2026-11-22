import { FirstBagLearn } from "../FirstBagLearn";
import { FirstBagPractice } from "../FirstBagPractice";
import { FirstBagWatch } from "../FirstBagWatch";
import { NUMBER_ONE_BUILD } from "./utils/build";
import { NUMBER_ONE_SLIDES } from "./utils/slides";
import type { LessonScreenProps } from "../../../../../models/Lesson";

export function NumberOne(screen: LessonScreenProps) {
	const { id } = screen.section;

	if (id === "learn") return <FirstBagLearn build={NUMBER_ONE_BUILD} slides={NUMBER_ONE_SLIDES} {...screen} />;

	if (id === "watch") return <FirstBagWatch build={NUMBER_ONE_BUILD} name={screen.lesson.title} {...screen} />;

	return <FirstBagPractice build={NUMBER_ONE_BUILD} {...screen} />;
}
