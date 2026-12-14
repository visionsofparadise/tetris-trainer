import { loadGame } from "../../Drill/utils/loadGame";
import type { Demo } from "../RouteDemo";
import type { Game } from "@tetris-trainer/game";

export const loadDemo = (game: Game, { setup, steps }: Demo): void => {
	loadGame(game, setup);
	game.setUserInput(false);
	game.input(steps);
	game.resume();
};
