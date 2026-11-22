import { BoardSlides } from "../../../BoardSlides";
import { TargetPractice } from "../TargetPractice";
import { TargetWatch } from "../TargetWatch";
import { DROP_SLIDES } from "./utils/slides";
import { DROP_STAGES } from "./utils/stages";
import type { LessonScreenProps } from "../../../../../../models/Lesson";
import type { FamilyId } from "../utils/families";

const WATCH_FAMILIES: ReadonlyArray<FamilyId> = ["hard-drop", "tuck"];

export function DropChoice(screen: LessonScreenProps) {
	const { id } = screen.section;

	if (id === "learn") return <BoardSlides slides={DROP_SLIDES} {...screen} />;

	if (id === "watch") return <TargetWatch families={WATCH_FAMILIES} {...screen} />;

	return <TargetPractice stages={DROP_STAGES} {...screen} />;
}
