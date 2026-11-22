import { scope } from "opshot/react";
import { useMemo } from "react";
import { DrillProbe } from "./DrillProbe";
import { usePracticeControls } from "./hooks/usePracticeControls";
import { PracticeBoard } from "./PracticeBoard";
import { PracticeFrame } from "./PracticeFrame";
import { StagePanel, type PanelStage } from "./StagePanel";
import type { PracticeHandle } from "./hooks/useDrillPractice";
import type { LessonScreenProps } from "../../../../models/Lesson";
import type { BoardMark } from "../../../Play/Board";

interface MarkedStage<T> extends PanelStage<T> {
	readonly onMistake: "pause" | "restart";
}

interface MarkedPracticeProps<S, T extends string> extends LessonScreenProps {
	readonly practice: PracticeHandle<S>;
	readonly stages: ReadonlyArray<PanelStage<T>>;
	readonly stage: MarkedStage<T>;
	readonly progress: { readonly label: string; readonly value: string };
	readonly marks: ReadonlyArray<BoardMark>;
	readonly next: string;
	readonly probe: string | null;
	readonly onStage: (id: T) => void;
}

function MarkedPracticeView<S, T extends string>({
	practice,
	stages,
	stage,
	progress,
	marks,
	next,
	probe,
	onStage,
	...screen
}: MarkedPracticeProps<S, T>) {
	const { context } = screen;
	const { session } = practice;
	const labels = useMemo(() => ({ next }), [next]);
	const controls = usePracticeControls(
		practice,
		{ isRestart: stage.onMistake === "restart", resumes: false },
		labels,
		context,
	);

	return (
		<PracticeFrame
			controls={controls}
			panel={
				<>
					<StagePanel
						stages={stages}
						stage={stage}
						label={progress.label}
						value={progress.value}
						isPassed={session.passed.includes(stage.id)}
						controls={controls}
						onStage={onStage}
					/>
					{probe !== null && <DrillProbe owner={session.owner}>{probe}</DrillProbe>}
				</>
			}
			{...screen}
		>
			<PracticeBoard session={session} marks={marks} showNext={false} pause={controls.pause} context={context} />
		</PracticeFrame>
	);
}

export const MarkedPractice = scope(MarkedPracticeView) as typeof MarkedPracticeView;
