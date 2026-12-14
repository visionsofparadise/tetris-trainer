import type { Game, GameStart } from "@tetris-trainer/game";

export const loadGame = (game: Game, setup: GameStart): Game => {
	game.setGravity(0);
	game.load(setup);

	return game;
};
