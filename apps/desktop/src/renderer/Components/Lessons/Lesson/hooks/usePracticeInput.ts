import { useCue } from "../../../../hooks/useCue";
import { useGameKeyboard } from "../../../../hooks/useGameKeyboard";
import { useContinueKey } from "./useContinueKey";
import type { AppContext } from "../../../../models/AppContext";
import type { Game } from "@tetris-trainer/game";

interface PracticeInput {
	readonly game: Game;
	readonly isMistake: boolean;
	readonly isPaused: boolean;
	readonly clears: number;
	readonly onRetry: () => void;
	readonly onContinue: () => void;
}

export const usePracticeInput = (input: PracticeInput, context: AppContext): void => {
	const { game, isMistake, isPaused, clears, onRetry, onContinue } = input;

	useGameKeyboard(game, onRetry, context, isPaused);
	useContinueKey(isMistake, onContinue, context);
	useCue(context.sound, "success", clears);
	useCue(context.sound, "failure", isMistake);
};
