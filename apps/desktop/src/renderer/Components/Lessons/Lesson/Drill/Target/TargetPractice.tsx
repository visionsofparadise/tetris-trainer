import { scope } from "opshot/react";
import { useCallback, useMemo } from "react";
import { useDrillPractice, type PracticeHandle } from "../hooks/useDrillPractice";
import { MarkedPractice } from "../MarkedPractice";
import { playerOf } from "../utils/player";
import { randomSeed } from "../utils/randomSeed";
import { describeTarget } from "./utils/describe";
import { targetProgress } from "./utils/progress";
import {
	firstTarget,
	roundMarks,
	startTarget,
	targetCallbacks,
	TARGET_POLICY,
	type TargetStage,
	type TargetState,
} from "./utils/targetDrill";
import type { LessonScreenProps } from "../../../../../models/Lesson";

interface TargetPracticeProps extends LessonScreenProps {
	readonly stages: ReadonlyArray<TargetStage>;
}

interface PracticeViewProps extends TargetPracticeProps {
	readonly practice: PracticeHandle<TargetState>;
	readonly onStage: (id: string) => void;
}

const PracticeView = scope<PracticeViewProps>(({ practice, ...rest }) => {
	const { state } = practice.session;
	const { stage, round } = state;

	const marks = useMemo(() => roundMarks(round), [round]);

	return (
		<MarkedPractice
			practice={practice}
			stage={stage}
			progress={targetProgress(state)}
			marks={marks}
			next="Next board"
			probe={import.meta.env.DEV ? describeTarget(state, playerOf(rest.context.settings.config)) : null}
			{...rest}
		/>
	);
});

export function TargetPractice({ stages, ...screen }: TargetPracticeProps) {
	const { settings } = screen.context;

	const start = useCallback(() => firstTarget(stages), [stages]);
	const callbacks = useCallback(() => targetCallbacks(playerOf(settings.config)), [settings]);
	const practice = useDrillPractice(start, callbacks, TARGET_POLICY);
	const { onStart } = practice;

	const handleStage = useCallback(
		(id: string) => {
			const stage = stages.find((candidate) => candidate.id === id);

			if (stage) onStart(startTarget(stage, randomSeed()));
		},
		[stages, onStart],
	);

	return <PracticeView practice={practice} onStage={handleStage} stages={stages} {...screen} />;
}
