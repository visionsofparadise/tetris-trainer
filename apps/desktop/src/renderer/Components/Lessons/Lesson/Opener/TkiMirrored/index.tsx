import { FirstBagLearn } from "../FirstBagLearn";
import { FirstBagPractice } from "../FirstBagPractice";
import { FirstBagWatch } from "../FirstBagWatch";
import { TKI_MIRRORED_BUILD } from "./utils/build";
import { TKI_MIRRORED_SLIDES } from "./utils/slides";
import type { LessonScreenProps } from "../../../../../models/Lesson";

export function TkiMirrored(screen: LessonScreenProps) {
	const { id } = screen.section;

	if (id === "learn") return <FirstBagLearn build={TKI_MIRRORED_BUILD} slides={TKI_MIRRORED_SLIDES} {...screen} />;

	if (id === "watch") return <FirstBagWatch build={TKI_MIRRORED_BUILD} name={screen.lesson.title} {...screen} />;

	return <FirstBagPractice build={TKI_MIRRORED_BUILD} {...screen} />;
}
