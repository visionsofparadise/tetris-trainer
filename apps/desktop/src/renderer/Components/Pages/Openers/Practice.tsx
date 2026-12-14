import { scope } from "opshot/react";
import { useMemo, useState } from "react";
import { keyLabel } from "../../../utils/keyLabel";
import { LabelRow } from "../../UI/LabelRow";
import { useBoardView } from "../hooks/useBoardView";
import { useLayout } from "../hooks/useLayout";
import { usePracticeInput } from "../hooks/usePracticeInput";
import { useResuming } from "../hooks/useResuming";
import { useSuccessFlash } from "../hooks/useSuccessFlash";
import { Segmented, type SegmentedOption } from "../UI/Segmented";
import { StagePicker } from "../UI/StagePicker";
import { retryHints } from "../utils/retryHints";
import { useBuildPractice } from "./hooks/useBuildPractice";
import { useKeyPress } from "./hooks/useKeyPress";
import { OrderControls } from "./OrderControls";
import { ProgressSegments } from "./ProgressSegments";
import { decisionMarks, NO_MARKS } from "./utils/decisionMarks";
import { bestFinish, FINISH_LOCKS } from "./utils/finish";
import { mistakeMarks, mistakeNotes } from "./utils/mistakeNotes";
import { FINISH_GOALS, ORDER_GOALS, ORDER_OPTIONS } from "./utils/orderOptions";
import { pieceCount, placedCount, plan } from "./utils/planner";
import type { Build } from "./models/Build";
import type { AppContext } from "../../../models/AppContext";

const IMPOSSIBLE_CODE = "Backspace";

type Guide = "off" | "on";

const GUIDE_OPTIONS: ReadonlyArray<SegmentedOption<Guide>> = [
	{ value: "off", label: "Off" },
	{ value: "on", label: "On" },
];

interface OpenerPracticeProps {
	readonly build: Build;
	readonly context: AppContext;
}

export const OpenerPractice = scope<OpenerPracticeProps>(({ build, context }) => {
	const { session, onDeal, onFilter, onRetry, onRestart, onImpossible } = useBuildPractice(build, context);
	const { status, filter, mistake, clears, state, phase, finish, locks } = session;
	const { board, settings } = context;
	const { config } = settings;
	const pieces = build.finish ? FINISH_LOCKS : pieceCount(build);
	const placed = build.finish ? locks : placedCount(build, state);
	const isMistake = status === "mistake";
	const canCallImpossible = status === "playing" && filter === "mixed";
	const [guide, setGuide] = useState<Guide>("off");

	const guideMarks = useMemo(() => {
		if (guide === "off" || status !== "playing") return NO_MARKS;

		return decisionMarks(phase === "finish" ? (bestFinish(finish) ?? undefined) : plan(build, state)?.[0]);
	}, [guide, status, build, state, phase, finish]);

	const handleDeal = useResuming(onDeal, context);
	const handleRestart = useResuming(onRestart, context);
	const handleRetry = useResuming(onRetry, context);

	const notes = useMemo(() => (mistake ? mistakeNotes(mistake) : undefined), [mistake]);
	const mistakeBoardMarks = useMemo(() => (mistake ? mistakeMarks(mistake) : null), [mistake]);

	usePracticeInput({ isMistake, clears, onRetry: handleRetry, onContinue: handleRetry }, context);
	useKeyPress(IMPOSSIBLE_CODE, canCallImpossible && !board.isPaused, onImpossible);
	useBoardView({ control: isMistake ? "none" : "user", marks: mistakeBoardMarks ?? guideMarks, notes }, context);
	useSuccessFlash(clears, context);

	const hints = useMemo(
		() => [
			...(isMistake ? [`${keyLabel(config.controls.custom.hardDrop[0])} to retry`] : []),
			...(canCallImpossible ? [`${keyLabel(IMPOSSIBLE_CODE)} to call impossible`] : []),
			...retryHints(config, "restart the order"),
		],
		[isMistake, canCallImpossible, config],
	);

	useLayout({ hints }, context);

	return (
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
	);
});
