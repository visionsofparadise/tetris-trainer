import { LessonShell } from "../LessonShell";
import { MistakeControls } from "./MistakeControls";
import type { PracticeControls } from "./hooks/usePracticeControls";
import type { LessonScreenProps } from "../../../../models/Lesson";
import type { ReactNode } from "react";

interface PracticeFrameProps extends LessonScreenProps {
	readonly controls: PracticeControls;
	readonly panel: ReactNode;
	readonly children: ReactNode;
}

export function PracticeFrame({ controls, panel, children, lesson, view, onNavigate, context }: PracticeFrameProps) {
	const { pause, hints } = controls;

	return (
		<LessonShell
			lesson={lesson}
			view={view}
			onNavigate={onNavigate}
			context={context}
			pause={pause}
			hints={hints}
			panel={
				<>
					{panel}
					<MistakeControls controls={controls} />
				</>
			}
		>
			{children}
		</LessonShell>
	);
}
