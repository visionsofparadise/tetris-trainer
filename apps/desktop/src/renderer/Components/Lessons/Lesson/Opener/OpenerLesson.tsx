import { OpenerLearn } from "./OpenerLearn";
import { OpenerPractice } from "./OpenerPractice";
import { OpenerWatch } from "./OpenerWatch";
import type { BoardSlide } from "../Slide";
import type { Build } from "./models/Build";
import type { LessonScreenProps } from "../../../../models/Lesson";

interface OpenerLessonProps extends LessonScreenProps {
	readonly build: Build;
	readonly slides: ReadonlyArray<BoardSlide>;
}

export function OpenerLesson({ build, slides, ...screen }: OpenerLessonProps) {
	const { id } = screen.section;

	if (id === "learn") return <OpenerLearn build={build} slides={slides} {...screen} />;

	if (id === "watch") return <OpenerWatch build={build} name={screen.lesson.title} {...screen} />;

	return <OpenerPractice build={build} {...screen} />;
}
