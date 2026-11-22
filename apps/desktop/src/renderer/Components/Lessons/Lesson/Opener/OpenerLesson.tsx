import { OpenerLearn } from "./OpenerLearn";
import { OpenerPractice } from "./OpenerPractice";
import { OpenerWatch } from "./OpenerWatch";
import type { Opener } from "./models/Opener";
import type { LessonScreenProps } from "../../../../models/Lesson";

interface OpenerLessonProps extends LessonScreenProps {
	readonly opener: Opener;
}

export function OpenerLesson({ opener, ...screen }: OpenerLessonProps) {
	const { id } = screen.section;

	if (id === "learn") return <OpenerLearn opener={opener} {...screen} />;

	if (id === "watch") return <OpenerWatch opener={opener} {...screen} />;

	return <OpenerPractice opener={opener} {...screen} />;
}
