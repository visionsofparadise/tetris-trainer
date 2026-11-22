import { BoardSlides } from "../../BoardSlides";
import { Practice } from "./Practice";
import { WELLS_SLIDES } from "./utils/slides";
import { Watch } from "./Watch";
import type { LessonScreenProps } from "../../../../../models/Lesson";

export function ColumnWells(screen: LessonScreenProps) {
	const { id } = screen.section;

	if (id === "learn") return <BoardSlides slides={WELLS_SLIDES} {...screen} />;

	if (id === "watch") return <Watch {...screen} />;

	return <Practice {...screen} />;
}
