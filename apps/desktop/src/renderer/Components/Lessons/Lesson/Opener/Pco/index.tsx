import { FirstBagLearn } from "../FirstBagLearn";
import { FirstBagPractice } from "../FirstBagPractice";
import { FirstBagWatch } from "../FirstBagWatch";
import { PCO_BUILD } from "./utils/build";
import { PCO_SLIDES } from "./utils/slides";
import type { LessonScreenProps } from "../../../../../models/Lesson";

export function Pco(screen: LessonScreenProps) {
	const { id } = screen.section;

	if (id === "learn") return <FirstBagLearn build={PCO_BUILD} slides={PCO_SLIDES} {...screen} />;

	if (id === "watch") return <FirstBagWatch build={PCO_BUILD} name={screen.lesson.title} {...screen} />;

	return <FirstBagPractice build={PCO_BUILD} {...screen} />;
}
