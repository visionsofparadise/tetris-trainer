import { scope } from "opshot/react";
import { useMemo, useState } from "react";
import { PAUSE_HINT, usePause } from "../../../../hooks/usePause";
import { keyLabel } from "../../../../utils/keyLabel";
import { retryHints } from "../../../../utils/retryHints";
import { LabelRow } from "../../../UI/LabelRow";
import { usePracticeInput } from "../hooks/usePracticeInput";
import { useResuming } from "../hooks/useResuming";
import { LessonBoard } from "../LessonBoard";
import { LessonShell } from "../LessonShell";
import { Segmented, type SegmentedOption } from "../Segmented";
import { StagePicker } from "../StagePicker";
import { useBuildPractice, type BuildPractice } from "./hooks/useBuildPractice";
import { useKeyPress } from "./hooks/useKeyPress";
import { OrderControls } from "./OrderControls";
import { ProgressSegments } from "./ProgressSegments";
import { decisionMarks, NO_MARKS } from "./utils/decisionMarks";
import { bestFinish, FINISH_LOCKS } from "./utils/finish";
import { mistakeMarks, mistakeNotes } from "./utils/mistakeNotes";
import { FINISH_GOALS, ORDER_GOALS, ORDER_OPTIONS } from "./utils/orderOptions";
import { pieceCount, placedCount, plan } from "./utils/planner";
import type { Build } from "./models/Build";
import type { AppContext } from "../../../../models/AppContext";
import type { Lesson, LessonScreenProps } from "../../../../models/Lesson";
import type { View } from "../../../../models/View";

const IMPOSSIBLE_CODE = "Backspace";

type Guide = "off" | "on";

const GUIDE_OPTIONS: ReadonlyArray<SegmentedOption<Guide>> = [
	{ value: "off", label: "Off" },
	{ value: "on", label: "On" },
];

interface PracticeViewProps extends BuildPractice {
	readonly build: Build;
	readonly lesson: Lesson;
	readonly view: View;
	readonly onNavigate: (view: View) => void;
	readonly context: AppContext;
}

const PracticeView = scope<PracticeViewProps>(
	({ session, onDeal, onFilter, onRetry, onRestart, onImpossible, build, lesson, view, onNavigate, context }) => {
		const { status, filter, mistake, clears } = session;
		const { config } = context.settings;
		const pieces = build.finish ? FINISH_LOCKS : pieceCount(build);
		const placed = build.finish ? session.locks : placedCount(build, session.state);
		const isMistake = status === "mistake";
		const canCallImpossible = status === "playing" && filter === "mixed";
		const pause = usePause(context);
		const [guide, setGuide] = useState<Guide>("off");

		const guideMarks = useMemo(() => {
			if (guide === "off" || status !== "playing") return NO_MARKS;

			return decisionMarks(
				session.phase === "finish" ? (bestFinish(session.finish) ?? undefined) : plan(build, session.state)?.[0],
			);
		}, [guide, status, build, session.state, session.phase, session.finish]);

		const handleDeal = useResuming(pause, onDeal);
		const handleRestart = useResuming(pause, onRestart);
		const handleRetry = useResuming(pause, onRetry);

		const notes = useMemo(() => (mistake ? mistakeNotes(mistake) : null), [mistake]);
		const mistakeBoardMarks = useMemo(() => (mistake ? mistakeMarks(mistake) : null), [mistake]);

		usePracticeInput(
			{
				game: session.game,
				isMistake,
				isPaused: pause.isPaused,
				clears,
				onRetry: handleRetry,
				onContinue: handleRetry,
			},
			context,
		);
		useKeyPress(IMPOSSIBLE_CODE, canCallImpossible && !pause.isPaused, onImpossible);

		return (
			<LessonShell
				lesson={lesson}
				view={view}
				onNavigate={onNavigate}
				context={context}
				pause={pause}
				hints={[
					...(isMistake ? [`${keyLabel(config.controls.custom.hardDrop[0])} to retry`] : []),
					...(canCallImpossible ? [`${keyLabel(IMPOSSIBLE_CODE)} to call impossible`] : []),
					...retryHints(config, "restart the order"),
					PAUSE_HINT,
				]}
				panel={
					<>
						<StagePicker
							options={ORDER_OPTIONS}
							value={filter}
							goal={(build.finish ? FINISH_GOALS : ORDER_GOALS)[filter]}
							onChange={onFilter}
						>
							<Segmented label="Guide" options={GUIDE_OPTIONS} value={guide} onChange={setGuide} />
						</StagePicker>
						<div className="flex flex-col gap-4">
							<LabelRow label="Progress" detail={`${placed} / ${pieces}`} tone={isMistake ? "pink" : "lime"} />
							<ProgressSegments total={pieces} done={placed} label="Pieces placed" isFailed={isMistake} />
						</div>
						<OrderControls
							isMistake={isMistake}
							canCallImpossible={canCallImpossible}
							onRestart={handleRestart}
							onRetry={handleRetry}
							onImpossible={onImpossible}
							onDeal={handleDeal}
						/>
					</>
				}
			>
				<LessonBoard
					game={session.game}
					control={isMistake ? "none" : "user"}
					context={context}
					marks={mistakeBoardMarks ?? guideMarks}
					pause={pause}
					clears={clears}
					notes={notes}
				/>
			</LessonShell>
		);
	},
);

interface FirstBagPracticeProps extends LessonScreenProps {
	readonly build: Build;
}

export function FirstBagPractice({ build, lesson, view, onNavigate, context }: FirstBagPracticeProps) {
	const { session, onDeal, onFilter, onRetry, onRestart, onImpossible } = useBuildPractice(build, context);

	return (
		<PracticeView
			session={session}
			onDeal={onDeal}
			onFilter={onFilter}
			onRetry={onRetry}
			onRestart={onRestart}
			onImpossible={onImpossible}
			build={build}
			lesson={lesson}
			view={view}
			onNavigate={onNavigate}
			context={context}
		/>
	);
}
