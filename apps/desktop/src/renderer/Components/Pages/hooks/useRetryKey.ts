import { findAction } from "@tetris-trainer/game";
import { useEffect } from "react";
import type { AppContext } from "../../../models/AppContext";

export const useRetryKey = (onRetry: () => void, context: AppContext): void => {
	const { settings } = context;

	useEffect(() => {
		const { config } = settings;

		const handleKeyDown = (event: KeyboardEvent) => {
			if (event.repeat || findAction(config, event.code) !== "retry") return;

			event.preventDefault();
			onRetry();
		};

		window.addEventListener("keydown", handleKeyDown);

		return () => window.removeEventListener("keydown", handleKeyDown);
	}, [onRetry, settings]);
};
