import { Learn } from "./Learn";
import { Practice } from "./Practice";
import { Watch } from "./Watch";
import type { LessonScreenProps } from "../../../../../models/Lesson";

export function Finesse(screen: LessonScreenProps) {
	const { id } = screen.section;

	if (id === "learn") return <Learn {...screen} />;

	if (id === "watch") return <Watch {...screen} />;

	return <Practice {...screen} />;
}
