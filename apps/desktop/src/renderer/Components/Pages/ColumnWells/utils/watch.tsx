import { LIVE_BUDGET } from "../../../../logic/search/budgets";
import { DEMO_HANDLING } from "../../../../utils/demoHandling";
import { PieceGlyph } from "../../../Board/Pieces/Glyph";
import { randomSeed } from "../../Drill/utils/randomSeed";
import { emptyOpening, loadOpening } from "./boards";
import { chooseMove, choiceKeys } from "./policy";
import { goalOf, wellsRules, WELLS_GRAVITY } from "./rules";
import type { WellStage } from "./stages";
import type { Move, Mover } from "../../../../logic/search/moves";
import type { SearchClient } from "../../../../models/SearchClient";
import type { WatchDeal } from "../../Drill/models/WatchDeal";
import type { ReactNode } from "react";

const WATCH_LOCKS = 30;

const THINK_MS = 300;

const QUAD_LINES = 4;

const WATCH_MOVER: Mover = { handling: DEMO_HANDLING, gravity: WELLS_GRAVITY };

const thinking = (signal: AbortSignal): Promise<void> =>
	new Promise((resolve, reject) => {
		const stop = (): void => {
			clearTimeout(timer);
			reject(new Error("The Watch round stopped"));
		};
		const timer = setTimeout(() => {
			signal.removeEventListener("abort", stop);
			resolve();
		}, THINK_MS);

		if (signal.aborted) stop();
		else signal.addEventListener("abort", stop, { once: true });
	});

const sideOf = (stage: WellStage, { cells, lines }: Move): string => {
	if (lines === QUAD_LINES) return "Quad";

	if (stage.layout === "6-3") return cells.every(([x]) => x < stage.well) ? "Six-side" : "Three-side";

	return "Stack";
};

const watchLine = (stage: WellStage, move: Move): ReactNode => (
	<>
		{sideOf(stage, move)}: <PieceGlyph mino={move.placement.mino} />
	</>
);

export const wellsWatch = (search: SearchClient, stage: WellStage): WatchDeal<WellStage> => {
	const goal = goalOf(stage);

	return {
		round: stage,
		load: (game) => loadOpening(game, emptyOpening(randomSeed())),
		locks: WATCH_LOCKS,
		play: async (spawn, signal) => {
			await thinking(signal);

			const rules = wellsRules(stage, true, spawn.board);
			const before = await search.quadReady(spawn, goal, rules, WATCH_MOVER, LIVE_BUDGET);
			const choice = chooseMove(spawn, before, stage, rules, WATCH_MOVER, true);

			return { steps: choiceKeys(choice), line: choice && watchLine(stage, choice.move) };
		},
	};
};
