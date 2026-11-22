import { DEMO_HANDLING, type Game, LIVE_BUDGET, type Move, type Mover } from "@tetris-trainer/game";
import { randomSeed } from "../../utils/randomSeed";
import { emptyOpening, openingGame } from "./boards";
import { chooseMove, choiceKeys } from "./policy";
import { goalOf, wellsRules, WELLS_GRAVITY } from "./rules";
import { wellStage, type WellStage } from "./stages";
import type { SearchClient } from "../../../../../../models/SearchClient";
import type { WatchDeal } from "../../utils/drillWatch";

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

const watchStage = (count: number): WellStage => wellStage(count % 2 === 0 ? "nine-zero" : "six-three");

const sideOf = (stage: WellStage, { cells, lines }: Move): string => {
	if (lines === QUAD_LINES) return "Quad";

	if (stage.layout === "6-3") return cells.every(([x]) => x < stage.well) ? "Six-side" : "Three-side";

	return cells.some(([x]) => x === stage.well - 1) ? "Beside the well" : "Stack";
};

const watchLine = (stage: WellStage, move: Move): string =>
	`${sideOf(stage, move)}: ${move.placement.mino.toUpperCase()}`;

export const watchGame = (seed: number): Game => openingGame(emptyOpening(seed), DEMO_HANDLING);

export const wellsWatch = (search: SearchClient, count: number): WatchDeal<WellStage> => {
	const stage = watchStage(count);
	const goal = goalOf(stage);

	return {
		round: stage,
		game: watchGame(randomSeed()),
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
