import { scope } from "opshot/react";
import { useCallback, useMemo } from "react";
import { useDrillPractice, type DrillPractice } from "../hooks/useDrillPractice";
import { PracticeFrame } from "../PracticeFrame";
import { playerOf } from "../utils/player";
import { randomSeed } from "../utils/randomSeed";
import { describeFinesse } from "./utils/describe";
import { finesseCallbacks, FINESSE_POLICY, startFinesse, type FinesseState } from "./utils/finesseDrill";
import { finesseProgress } from "./utils/progress";
import { FINESSE_STAGES, finesseStage, type FinesseStageId } from "./utils/stages";
import { targetMarks } from "./utils/targets";
import type { LessonScreenProps } from "../../../../../models/Lesson";

const LABELS = { next: "Next piece" };

const startFirst = (): FinesseState => startFinesse("cells", randomSeed());

interface PracticeViewProps extends LessonScreenProps {
	readonly practice: DrillPractice<FinesseState>;
	readonly onStage: (id: FinesseStageId) => void;
}

const PracticeView = scope<PracticeViewProps>(({ practice, onStage, ...screen }) => {
	const { state } = practice.session;
	const { id, goal, onMistake } = finesseStage(state.stage);
	const { target } = state;

	const marks = useMemo(() => targetMarks(target), [target]);

	return (
		<PracticeFrame
			practice={practice}
			isRestart={onMistake === "restart"}
			resumes={false}
			labels={LABELS}
			stages={FINESSE_STAGES}
			stage={id}
			goal={goal}
			onStage={onStage}
			progress={finesseProgress(state)}
			probe={import.meta.env.DEV ? describeFinesse(state, playerOf(screen.context.settings.config)) : null}
			marks={marks}
			showNext={false}
			{...screen}
		/>
	);
});

export function Practice(screen: LessonScreenProps) {
	const { settings } = screen.context;

	const callbacks = useCallback(() => finesseCallbacks(playerOf(settings.config)), [settings]);
	const practice = useDrillPractice(startFirst, callbacks, FINESSE_POLICY);
	const { onStart } = practice;

	const handleStage = useCallback((id: FinesseStageId) => onStart(startFinesse(id, randomSeed())), [onStart]);

	return <PracticeView practice={practice} onStage={handleStage} {...screen} />;
}
