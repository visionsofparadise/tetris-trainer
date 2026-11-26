import { BoardSlides } from "../../../BoardSlides";
import { Practice } from "../Practice";
import { NINE_ZERO_SLIDES } from "../utils/slides";
import { NINE_ZERO_STAGES, wellStage } from "../utils/stages";
import { Watch } from "../Watch";
import type { LessonScreenProps } from "../../../../../../models/Lesson";

const WATCH_STAGE = wellStage("nine-zero");

export function NineZero(screen: LessonScreenProps) {
	const { id } = screen.section;

	if (id === "learn") return <BoardSlides slides={NINE_ZERO_SLIDES} {...screen} />;

	if (id === "watch") return <Watch stage={WATCH_STAGE} {...screen} />;

	return <Practice stages={NINE_ZERO_STAGES} {...screen} />;
}
