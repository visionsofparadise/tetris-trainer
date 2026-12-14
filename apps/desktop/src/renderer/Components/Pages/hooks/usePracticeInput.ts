import { useContinueKey } from "./useContinueKey";
import { useCue } from "./useCue";
import { useRetryKey } from "./useRetryKey";
import type { AppContext } from "../../../models/AppContext";

interface PracticeInput {
	readonly isMistake: boolean;
	readonly clears: number;
	readonly onRetry: () => void;
	readonly onContinue: () => void;
}

export const usePracticeInput = (input: PracticeInput, context: AppContext): void => {
	const { isMistake, clears, onRetry, onContinue } = input;

	useRetryKey(onRetry, context);
	useContinueKey(isMistake, onContinue, context);
	useCue(context.sound, "success", clears);
	useCue(context.sound, "failure", isMistake);
};
