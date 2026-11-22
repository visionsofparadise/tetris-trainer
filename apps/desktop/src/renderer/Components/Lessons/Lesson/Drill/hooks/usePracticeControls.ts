import { useMemo } from "react";
import { usePause, type PauseControl } from "../../../../../hooks/usePause";
import { usePracticeInput } from "../../hooks/usePracticeInput";
import { useResuming } from "../../hooks/useResuming";
import { canResume } from "../utils/drillRecovery";
import { practiceWords, type PracticeLabels } from "../utils/practiceWords";
import type { PracticeHandle } from "./useDrillPractice";
import type { AppContext } from "../../../../../models/AppContext";
import type { PracticeMode } from "../models/PracticeMode";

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

export const usePracticeControls = <S>(
	practice: PracticeHandle<S>,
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
	const resumes = canResume(session, mode);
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
