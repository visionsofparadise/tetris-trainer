import { useMutableState } from "opshot/react";
import { useEffect } from "react";
import { clearName, isScored } from "../../../utils/clearName";
import type { Game } from "@tetris-trainer/game";

export interface ClearReadout {
	name: string | null;
	attack: number;
	combo: number;
	b2b: number;
}

const NO_CLEAR: ClearReadout = { name: null, attack: 0, combo: -1, b2b: -1 };

export const useLastClear = (game: Game): ClearReadout => {
	const clear = useMutableState<ClearReadout>(() => ({ ...NO_CLEAR }));

	useEffect(() => {
		const offLoad = game.on("load", () => Object.assign(clear, NO_CLEAR));
		const offPlace = game.on("place", (event) => {
			clear.combo = event.combo;
			clear.b2b = event.b2b;

			if (!isScored(event)) return;

			clear.name = clearName(event);
			clear.attack = event.attack;
		});

		return () => {
			offLoad();
			offPlace();
		};
	}, [game, clear]);

	return clear;
};
