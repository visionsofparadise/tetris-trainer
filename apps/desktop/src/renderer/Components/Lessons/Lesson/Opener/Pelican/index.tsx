import { FirstBagLearn } from "../FirstBagLearn";
import { FirstBagPractice } from "../FirstBagPractice";
import { FirstBagWatch } from "../FirstBagWatch";
import { PELICAN_BUILD } from "./utils/build";
import { PELICAN_SLIDES } from "./utils/slides";
import type { LessonScreenProps } from "../../../../../models/Lesson";

export function Pelican(screen: LessonScreenProps) {
	const { id } = screen.section;

	if (id === "learn") return <FirstBagLearn build={PELICAN_BUILD} slides={PELICAN_SLIDES} {...screen} />;

	if (id === "watch") return <FirstBagWatch build={PELICAN_BUILD} name={screen.lesson.title} {...screen} />;

	return <FirstBagPractice build={PELICAN_BUILD} {...screen} />;
}
