import { Game, type GameStart } from "@tetris-trainer/game";
import { simBoardOf, type SimBoard } from "../../../../logic/search/sim/simBoard";
import { DEMO_HANDLING } from "../../../../utils/demoHandling";
import type { TargetRound } from "./families";

const roundSetup = ({ rows, mino }: TargetRound): GameStart => ({
	events: [{ rows }],
	validate: false,
	queue: { pieces: [mino], mode: "any" },
	holdEnabled: false,
});

export const loadRound = (game: Game, round: TargetRound): Game => {
	game.setGravity(0);
	game.load(roundSetup(round));

	return game;
};

export const roundBoard = (round: TargetRound): SimBoard => simBoardOf(loadRound(new Game(DEMO_HANDLING), round).board);
