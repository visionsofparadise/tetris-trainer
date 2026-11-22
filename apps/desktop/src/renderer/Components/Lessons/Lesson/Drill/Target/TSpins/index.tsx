import { BoardSlides } from "../../../BoardSlides";
import { TargetPractice } from "../TargetPractice";
import { TargetWatch } from "../TargetWatch";
import { T_SPIN_SLIDES } from "./utils/slides";
import { T_SPIN_STAGES } from "./utils/stages";
import type { LessonScreenProps } from "../../../../../../models/Lesson";
import type { FamilyId } from "../utils/families";

const WATCH_FAMILIES: ReadonlyArray<FamilyId> = ["tsd", "tss", "mini", "tst"];

export function TSpins(screen: LessonScreenProps) {
	const { id } = screen.section;

	if (id === "learn") return <BoardSlides slides={T_SPIN_SLIDES} {...screen} />;

	if (id === "watch") return <TargetWatch families={WATCH_FAMILIES} {...screen} />;

	return <TargetPractice stages={T_SPIN_STAGES} {...screen} />;
}
