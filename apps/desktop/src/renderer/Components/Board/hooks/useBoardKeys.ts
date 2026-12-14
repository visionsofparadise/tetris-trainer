import { findAction } from "@tetris-trainer/game";
import { useEffect } from "react";
import { PAUSE_CODE } from "../utils/pauseKey";
import type { AppContext } from "../../../models/AppContext";

export const useBoardKeys = (context: AppContext): void => {
	const { board, settings } = context;

	useEffect(() => {
		const { config } = settings;
		const { game } = board;

		const handleKeyDown = (event: KeyboardEvent) => {
			const action = findAction(config, event.code);

			if (event.code === PAUSE_CODE || action === "exit") {
				event.preventDefault();

				if (!event.repeat) board.toggle();

				return;
			}

			if (action === undefined || action === "retry") return;

			event.preventDefault();

			if (!event.repeat && !board.isPaused && board.control === "user") game.press(action);
		};

		const handleKeyUp = (event: KeyboardEvent) => {
			const action = findAction(config, event.code);

			if (action === undefined || action === "retry" || action === "exit") return;

			event.preventDefault();
			game.release(action);
		};

		window.addEventListener("keydown", handleKeyDown);
		window.addEventListener("keyup", handleKeyUp);

		return () => {
			window.removeEventListener("keydown", handleKeyDown);
			window.removeEventListener("keyup", handleKeyUp);
		};
	}, [board, settings]);
};
