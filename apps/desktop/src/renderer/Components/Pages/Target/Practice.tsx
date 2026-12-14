import { identify } from "opshot";
import { scope } from "opshot/react";
import { useCallback, useMemo } from "react";
import { useDrillPractice } from "../Drill/hooks/useDrillPractice";
import { DrillPractice } from "../Drill/Practice";
import { StagePanel } from "../Drill/StagePanel";
import { playerOf } from "../Drill/utils/player";
import { randomSeed } from "../Drill/utils/randomSeed";
import { describeTarget } from "./utils/describe";
import { targetProgress } from "./utils/progress";
import {
	firstTarget,
	roundMarks,
	startTarget,
	targetCallbacks,
	TARGET_POLICY,
	type TargetStage,
} from "./utils/targetDrill";
import type { AppContext } from "../../../models/AppContext";

const LABELS = { next: "Next board" };

interface TargetPracticeProps {
	readonly stages: ReadonlyArray<TargetStage>;
	readonly context: AppContext;
}

export const TargetPractice = scope<TargetPracticeProps>(({ stages, context }) => {
	const { settings } = context;
	const settingsId = identify(settings);

	const start = useCallback(() => firstTarget(stages), [stages]);
	const callbacks = useCallback(() => targetCallbacks(playerOf(settings.config)), [settingsId]);
	const practice = useDrillPractice(start, callbacks, TARGET_POLICY, context);
	const { session, onStart } = practice;
	const { state, passed, status } = session;
	const { stage, round } = state;

	const handleStage = useCallback(
		(id: string) => {
			const picked = stages.find((candidate) => candidate.id === id);

			if (picked) onStart(startTarget(picked, randomSeed()));
		},
		[stages, onStart],
	);

	const marks = useMemo(() => roundMarks(round), [round]);
	const mode = useMemo(() => ({ isRestart: stage.onMistake === "restart", resumes: false }), [stage]);

	return (
		<DrillPractice
			practice={practice}
			mode={mode}
			labels={LABELS}
			marks={marks}
			showNext={false}
			probe={import.meta.env.DEV ? describeTarget(state, playerOf(settings.config)) : null}
			context={context}
		>
			<StagePanel
				stages={stages}
				stage={stage}
				progress={targetProgress(state)}
				isPassed={passed.includes(stage.id)}
				isMistake={status === "mistake"}
				onStage={handleStage}
				context={context}
			/>
		</DrillPractice>
	);
});
