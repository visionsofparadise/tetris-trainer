import { DEMO_HANDLING, type Game, type GameSetup, type ScriptStep } from "@tetris-trainer/game";
import { loadGame } from "../../utils/loadGame";
import type { BoardMark } from "../../../../../../models/BoardMark";

export interface Demo {
	readonly setup: GameSetup;
	readonly steps: ReadonlyArray<ScriptStep>;
	readonly marks: ReadonlyArray<BoardMark>;
}

export const loadDemo = ({ setup, steps }: Demo): Game => {
	const game = loadGame(setup, DEMO_HANDLING);

	game.setUserInput(false);
	game.input(steps);

	return game;
};
