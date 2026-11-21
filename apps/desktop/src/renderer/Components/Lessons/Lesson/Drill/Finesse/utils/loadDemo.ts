import { DEMO_HANDLING, type Game } from "@tetris-trainer/game";
import { loadGame } from "../../utils/loadGame";
import type { Demo } from "../RouteDemo";

export const loadDemo = ({ setup, steps }: Demo): Game => {
	const game = loadGame(setup, DEMO_HANDLING);

	game.setUserInput(false);
	game.input(steps);

	return game;
};
