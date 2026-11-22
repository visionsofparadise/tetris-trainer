import { useMemo } from "react";
import { usePause, type PauseControl } from "../../../../../hooks/usePause";
import { usePracticeInput } from "../../hooks/usePracticeInput";
import { useResuming } from "../../hooks/useResuming";
import { hasResume } from "../utils/drillSession";
import { practiceWords, type PracticeLabels } from "../utils/practiceWords";
import type { DrillPractice } from "./useDrillPractice";
import type { AppContext } from "../../../../../models/AppContext";

export interface PracticeControls {
	readonly pause: PauseControl;
	readonly isMistake: boolean;
	readonly isRestart: boolean;
	readonly onRetry: () => void;
	readonly onContinue: () => void;
	readonly retryLabel: string;
	readonly continueLabel: string;
	readonly hints: ReadonlyArray<string>;
}

interface PracticeMode {
	readonly isRestart: boolean;
	readonly resumes: boolean;
}

export const usePracticeControls = <S>(
	practice: DrillPractice<S>,
	mode: PracticeMode,
	labels: PracticeLabels,
	context: AppContext,
): PracticeControls => {
	const { session, onRetry, onContinue } = practice;
	const { game, status, clears } = session;
	const { config } = context.settings;
	const { isRestart } = mode;
	const { next, resume } = labels;
	const isMistake = status === "mistake";
	const resumes = isMistake && !isRestart && mode.resumes && hasResume(session);
	const pause = usePause(context);
	const handleRetry = useResuming(pause, onRetry);
	const handleContinue = useResuming(pause, onContinue);

	usePracticeInput(
		{ game, isMistake, isPaused: pause.isPaused, clears, onRetry: handleRetry, onContinue: handleContinue },
		context,
	);

	const words = useMemo(
		() => practiceWords(config, { next, resume }, { isMistake, isRestart, resumes }),
		[config, next, resume, isMistake, isRestart, resumes],
	);

	return { pause, isMistake, isRestart, onRetry: handleRetry, onContinue: handleContinue, ...words };
};
