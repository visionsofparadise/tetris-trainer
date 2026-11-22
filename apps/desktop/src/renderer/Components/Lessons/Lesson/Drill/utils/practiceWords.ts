import { PAUSE_HINT } from "../../../../../hooks/usePause";
import { keyLabel } from "../../../../../utils/keyLabel";
import { retryHints } from "../../../../../utils/retryHints";
import type { TetrioConfig } from "@tetris-trainer/game";

export interface PracticeLabels {
	readonly next: string;
	readonly resume?: string;
}

interface PracticeMoment {
	readonly isMistake: boolean;
	readonly isRestart: boolean;
	readonly resumes: boolean;
}

interface PracticeWords {
	readonly retryLabel: string;
	readonly continueLabel: string;
	readonly hints: ReadonlyArray<string>;
}

export const practiceWords = (
	config: TetrioConfig,
	{ next, resume }: PracticeLabels,
	{ isMistake, isRestart, resumes }: PracticeMoment,
): PracticeWords => {
	const { hardDrop } = config.controls.custom;
	const key = keyLabel(hardDrop[0]);
	const retryLabel = isRestart ? "Restart the run" : isMistake ? "Retry the piece" : "Restart the piece";
	const continueLabel = resumes ? (resume ?? next) : next;
	const continueHint = resumes
		? `${key} to ${continueLabel.toLowerCase()}`
		: `${key} for the ${continueLabel.toLowerCase()}`;

	return {
		retryLabel,
		continueLabel,
		hints: [
			...(isMistake && !isRestart ? [continueHint] : []),
			...retryHints(config, retryLabel.toLowerCase(), isMistake && isRestart ? hardDrop.slice(0, 1) : []),
			PAUSE_HINT,
		],
	};
};
