import { DrillPractice } from "./DrillPractice";
import { DrillWatch } from "./DrillWatch";
import type { Drill, DrillStage } from "./models/Drill";
import type { LessonScreenProps } from "../../../../models/Lesson";
import type { ReactNode } from "react";

interface DrillLessonProps<S, T extends DrillStage> extends LessonScreenProps {
	readonly drill: Drill<S, T>;
	readonly showNext: boolean;
	readonly learn?: ReactNode;
}

export function DrillLesson<S, T extends DrillStage>({ drill, showNext, learn, ...screen }: DrillLessonProps<S, T>) {
	const { watch, words } = drill;
	const { id } = screen.section;

	if (id === "learn") return learn;

	if (id === "watch" && watch) return <DrillWatch watch={watch} words={words} showNext={showNext} {...screen} />;

	return <DrillPractice drill={drill} showNext={showNext} {...screen} />;
}
