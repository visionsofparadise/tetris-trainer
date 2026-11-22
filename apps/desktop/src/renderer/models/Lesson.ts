import type { AppContext } from "./AppContext";
import type { View } from "./View";
import type { ComponentType } from "react";

export interface LessonSection {
	readonly id: string;
	readonly title: string;
}

export interface LessonScreenProps {
	readonly lesson: Lesson;
	readonly section: LessonSection;
	readonly view: View;
	readonly onNavigate: (view: View) => void;
	readonly context: AppContext;
}

export interface Lesson {
	readonly id: string;
	readonly title: string;
	readonly detail: string;
	readonly sections: ReadonlyArray<LessonSection>;
	readonly Component: ComponentType<LessonScreenProps>;
}

export interface LessonGroup {
	readonly title: string;
	readonly lessons: ReadonlyArray<Lesson>;
}
