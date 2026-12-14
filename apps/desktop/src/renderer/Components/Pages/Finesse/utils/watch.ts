import { shortestRoutes } from "../../../../logic/routes";
import { loadGame } from "../../Drill/utils/loadGame";
import { pick } from "./pick";
import { routeScript } from "./routeScript";
import { ruleNames } from "./ruleNames";
import { FINESSE_TARGETS, pieceSetup, routeRules, targetMarks } from "./targets";
import type { MarkedRound } from "../../Drill/models/MarkedRound";
import type { Player } from "../../Drill/models/Player";
import type { WatchDeal, WatchTurn } from "../../Drill/models/WatchDeal";

export const finesseWatch = (player: Player): WatchDeal<MarkedRound> => {
	const target = pick(FINESSE_TARGETS, Math.random());
	const route = shortestRoutes(target, player)[0] ?? [];
	const turn: WatchTurn = { steps: routeScript(route), line: null };

	return {
		round: { marks: targetMarks(target), narration: ruleNames(routeRules(target, route)) },
		load: (game) => loadGame(game, pieceSetup(target.mino)),
		locks: 1,
		play: () => Promise.resolve(turn),
	};
};
