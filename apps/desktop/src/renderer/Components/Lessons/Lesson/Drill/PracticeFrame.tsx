import { scope } from "opshot/react";
import { useMemo } from "react";
import { PieceText } from "../../../Play/Board/Pieces/PieceText";
import { useResuming } from "../hooks/useResuming";
import { LessonShell } from "../LessonShell";
import { StagePicker } from "../StagePicker";
import { DrillProbe } from "./DrillProbe";
import { usePracticeControls } from "./hooks/usePracticeControls";
import { MistakeControls } from "./MistakeControls";
import { PracticeBoard } from "./PracticeBoard";
import { PracticeProgress } from "./PracticeProgress";
import { stageOptions, type TitledStage } from "./utils/stageOptions";
import type { DrillPractice } from "./hooks/useDrillPractice";
import type { PracticeLabels } from "./utils/practiceWords";
import type { LessonScreenProps } from "../../../../models/Lesson";
import type { BoardMark } from "../../../Play/Board";
import type { BoardOverlay } from "../../../Play/Board";

interface PracticeFrameProps<S, T extends string> extends LessonScreenProps {
	readonly practice: DrillPractice<S>;
	readonly isRestart: boolean;
	readonly resumes: boolean;
	readonly labels: PracticeLabels;
	readonly stages: ReadonlyArray<TitledStage<T>>;
	readonly stage: T;
	readonly goal: string;
	readonly onStage: (stage: T) => void;
	readonly progress: { readonly label: string; readonly value: string };
	readonly probe: string | null;
	readonly marks: ReadonlyArray<BoardMark>;
	readonly overlays?: ReadonlyArray<BoardOverlay>;
	readonly showNext: boolean;
}

function PracticeFrameView<S, T extends string>({
	practice,
	isRestart,
	resumes,
	labels,
	stages,
	stage,
	goal,
	onStage,
	progress,
	probe,
	marks,
	overlays,
	showNext,
	lesson,
	view,
	onNavigate,
	context,
}: PracticeFrameProps<S, T>) {
	const { game, mistake, clears, passed, owner } = practice.session;
	const controls = usePracticeControls(practice, { isRestart, resumes }, labels, context);
	const { pause, isMistake, hints } = controls;
	const handleStage = useResuming(pause, onStage);
	const options = useMemo(() => stageOptions(stages), [stages]);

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
					<StagePicker options={options} value={stage} goal={goal} onChange={handleStage} />
					<PracticeProgress
						label={<PieceText text={progress.label} />}
						value={progress.value}
						isMistake={isMistake}
						isPassed={passed.includes(stage)}
					/>
					{probe !== null && <DrillProbe owner={owner}>{probe}</DrillProbe>}
					<MistakeControls controls={controls} />
				</>
			}
		>
			<PracticeBoard
				game={game}
				owner={owner}
				mistake={mistake}
				clears={clears}
				marks={marks}
				overlays={overlays}
				showNext={showNext}
				pause={pause}
				context={context}
			/>
		</LessonShell>
	);
}

export const PracticeFrame = scope(PracticeFrameView) as typeof PracticeFrameView;
