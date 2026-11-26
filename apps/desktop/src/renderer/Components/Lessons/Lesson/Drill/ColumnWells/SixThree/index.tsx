import { BoardSlides } from "../../../BoardSlides";
import { Practice } from "../Practice";
import { SIX_THREE_SLIDES } from "../utils/slides";
import { SIX_THREE_STAGES, wellStage } from "../utils/stages";
import { Watch } from "../Watch";
import type { LessonScreenProps } from "../../../../../../models/Lesson";

const WATCH_STAGE = wellStage("six-three");

export function SixThree(screen: LessonScreenProps) {
	const { id } = screen.section;

	if (id === "learn") return <BoardSlides slides={SIX_THREE_SLIDES} {...screen} />;

	if (id === "watch") return <Watch stage={WATCH_STAGE} {...screen} />;

	return <Practice stages={SIX_THREE_STAGES} {...screen} />;
}
