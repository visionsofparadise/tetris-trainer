import type { BoardSlide } from "../models/BoardSlide";
import type { Game } from "@tetris-trainer/game";

export const loadSlide = (game: Game, { board, queue }: Pick<BoardSlide, "board" | "queue">): Game => {
	game.load({
		events: board,
		validate: true,
		queue: queue ? { pieces: queue, mode: "fresh-bag" } : { pieces: [], mode: "any" },
		holdEnabled: true,
	});
	game.pause();

	return game;
};
