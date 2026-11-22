import { DEMO_HANDLING, finesseRoutes } from "@tetris-trainer/game";
import { loadGame } from "../../utils/loadGame";
import { pick } from "./pick";
import { routeScript } from "./routeScript";
import { slideTitles } from "./slides";
import { FINESSE_TARGETS, pieceSetup, routeRules, targetMarks } from "./targets";
import type { MarkedRound } from "../../models/MarkedRound";
import type { Player } from "../../models/Player";
import type { WatchDeal, WatchTurn } from "../../models/WatchDeal";

export const finesseWatch = (player: Player): WatchDeal<MarkedRound> => {
	const target = pick(FINESSE_TARGETS, Math.random());
	const route = finesseRoutes(target, player)[0] ?? [];
	const turn: WatchTurn = { steps: routeScript(route), line: null };

	return {
		round: { marks: targetMarks(target), narration: slideTitles(routeRules(target, route)) },
		game: loadGame(pieceSetup(target.mino), DEMO_HANDLING),
		locks: 1,
		play: () => Promise.resolve(turn),
	};
};
