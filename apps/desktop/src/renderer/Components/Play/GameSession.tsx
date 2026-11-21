import { Game } from "@tetris-trainer/game";
import { useCallback, useState } from "react";
import { useCue } from "../../hooks/useCue";
import { useGameKeyboard } from "../../hooks/useGameKeyboard";
import { Board } from "./Board";
import { GameOver } from "./GameOver";
import type { PauseControl } from "../../hooks/usePause";
import type { AppContext } from "../../models/AppContext";

interface GameSessionProps {
	readonly pause: PauseControl;
	readonly onRestart: () => void;
	readonly context: AppContext;
}

export function GameSession({ pause, onRestart, context }: GameSessionProps) {
	const { settings } = context;
	const [game] = useState(() => new Game(settings.config.handling));
	const [isOver, setIsOver] = useState(false);
	const handleGameOver = useCallback(() => setIsOver(true), []);

	useGameKeyboard(game, onRestart, context, pause.isPaused);
	useCue(context.sound, "failure", isOver);

	return (
		<Board game={game} control={isOver ? "none" : "user"} context={context} pause={pause} onGameOver={handleGameOver}>
			{isOver && <GameOver onRestart={onRestart} />}
		</Board>
	);
}
