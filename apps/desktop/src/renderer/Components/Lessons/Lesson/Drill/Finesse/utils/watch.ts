import { DEMO_HANDLING, finesseRoutes } from "@tetris-trainer/game";
import { loadGame } from "../../utils/loadGame";
import { pick } from "./pick";
import { routeScript } from "./routeScript";
import { slideTitles } from "./slides";
import { FINESSE_TARGETS, pieceSetup, routeRules, targetMarks } from "./targets";
import type { BoardMark } from "../../../../../Play/Board";
import type { Player } from "../../models/Player";
import type { WatchDeal } from "../../utils/drillWatch";

export interface FinesseWatchRound {
	readonly marks: ReadonlyArray<BoardMark>;
	readonly rules: ReadonlyArray<string>;
}

export const finesseWatch = (player: Player): WatchDeal<FinesseWatchRound> => {
	const target = pick(FINESSE_TARGETS, Math.random());
	const route = finesseRoutes(target, player)[0] ?? [];
	const turn = { steps: routeScript(route), line: null };

	return {
		round: { marks: targetMarks(target), rules: slideTitles(routeRules(target, route)) },
		game: loadGame(pieceSetup(target.mino), DEMO_HANDLING),
		locks: 1,
		play: () => Promise.resolve(turn),
	};
};
