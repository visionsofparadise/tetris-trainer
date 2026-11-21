import { DEMO_HANDLING, Game } from "@tetris-trainer/game";
import type { BoardSlide } from "../models/BoardSlide";

export const loadSlide = ({ board, queue }: BoardSlide): Game => {
	const game = new Game(DEMO_HANDLING);

	game.load({
		board,
		validate: true,
		queue: queue ? { pieces: queue, mode: "fresh-bag" } : { pieces: [], mode: "any" },
		holdEnabled: true,
	});
	game.pause();

	return game;
};
