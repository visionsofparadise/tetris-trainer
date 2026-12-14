import { TrackedSet } from "opshot";
import { useMutableState } from "opshot/react";
import { useEffect } from "react";
import type { Game, GameKey } from "@tetris-trainer/game";

export interface PressedKeys {
	readonly keys: TrackedSet<GameKey>;
}

export const useGameInput = (game: Game): PressedKeys => {
	const pressed = useMutableState<PressedKeys>(() => ({ keys: new TrackedSet<GameKey>() }));

	useEffect(() => {
		const release = () => pressed.keys.clear();
		const offLoad = game.on("load", release);
		const offRestore = game.on("restore", release);
		const offInput = game.on("input", ({ type, key }) => {
			if (type === "keydown") pressed.keys.add(key);
			else pressed.keys.delete(key);
		});

		return () => {
			offLoad();
			offRestore();
			offInput();
		};
	}, [game, pressed]);

	return pressed;
};
