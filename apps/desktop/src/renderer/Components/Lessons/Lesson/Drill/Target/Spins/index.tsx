import { BoardSlides } from "../../../BoardSlides";
import { TargetPractice } from "../TargetPractice";
import { TargetWatch } from "../TargetWatch";
import { SPIN_SLIDES } from "./utils/slides";
import { SPIN_STAGES } from "./utils/stages";
import type { LessonScreenProps } from "../../../../../../models/Lesson";
import type { FamilyId } from "../utils/families";

const WATCH_FAMILIES: ReadonlyArray<FamilyId> = ["s-z", "l-j"];

export function Spins(screen: LessonScreenProps) {
	const { id } = screen.section;

	if (id === "learn") return <BoardSlides slides={SPIN_SLIDES} {...screen} />;

	if (id === "watch") return <TargetWatch families={WATCH_FAMILIES} {...screen} />;

	return <TargetPractice stages={SPIN_STAGES} {...screen} />;
}
