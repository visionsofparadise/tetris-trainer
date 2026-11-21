import { Game, type GameSetup, type Handling } from "@tetris-trainer/game";

export const loadGame = (setup: GameSetup, handling: Handling, hasGravity = false): Game => {
	const game = new Game(handling);

	if (!hasGravity) game.setGravity(0);

	game.load(setup);

	return game;
};
