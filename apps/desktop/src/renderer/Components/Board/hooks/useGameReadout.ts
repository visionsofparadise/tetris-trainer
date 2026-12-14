import { useMutableState } from "opshot/react";
import { useEffect } from "react";
import { boardMetrics } from "../utils/boardMetrics";
import type { Game, Mino } from "@tetris-trainer/game";

const FRAMES_PER_SECOND = 60;

export interface GameReadout {
	isHoldEnabled: boolean;
	hold: Mino | null;
	next: ReadonlyArray<Mino>;
	pieces: number;
	lines: number;
	attack: number;
	frames: number;
	height: number;
	holes: number;
}

const readGame = (game: Game): GameReadout => ({
	isHoldEnabled: game.isHoldEnabled,
	hold: game.held,
	next: [...game.next],
	...game.stats,
	...boardMetrics(game.board),
});

const SCALARS = ["isHoldEnabled", "hold", "pieces", "lines", "attack", "height", "holes"] as const;

const assign = <K extends keyof GameReadout>(readout: GameReadout, key: K, value: GameReadout[K]): void => {
	if (readout[key] !== value) readout[key] = value;
};

const updateReadout = (readout: GameReadout, game: Game): void => {
	const latest = readGame(game);

	for (const key of SCALARS) assign(readout, key, latest[key]);

	if (latest.next.join("") !== readout.next.join("")) readout.next = latest.next;

	if (Math.floor(latest.frames / FRAMES_PER_SECOND) !== Math.floor(readout.frames / FRAMES_PER_SECOND))
		readout.frames = latest.frames;
};

export const useGameReadout = (game: Game): GameReadout => {
	const readout = useMutableState<GameReadout>(() => readGame(game));

	useEffect(() => {
		let frameId = 0;

		const poll = () => {
			updateReadout(readout, game);
			frameId = requestAnimationFrame(poll);
		};

		frameId = requestAnimationFrame(poll);

		return () => cancelAnimationFrame(frameId);
	}, [game, readout]);

	return readout;
};
