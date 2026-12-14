import { DEFAULT_GRAVITY, type Game, type Piece, type ScriptStep } from "@tetris-trainer/game";
import { dropSteps } from "../../../../logic/routes";
import type { Decision } from "./planner";

export interface ScriptPacing {
	readonly keyWait: number;
	readonly decisionWait: number;
}

export const DEMO_PACING: ScriptPacing = { keyWait: 6, decisionWait: 30 };

const decisionKeys = (decision: Decision): ReadonlyArray<ScriptStep> =>
	decision.kind === "hold" ? [{ tap: "hold" }] : (decision.keys ?? dropSteps(decision.position.placement));

export const planScript = (
	decisions: ReadonlyArray<Decision>,
	{ keyWait, decisionWait }: ScriptPacing,
): Array<ScriptStep> =>
	decisions.flatMap((decision) =>
		decisionKeys(decision).map((step, index) => ({ ...step, wait: index === 0 ? decisionWait : keyWait })),
	);

export const loadOrder = (game: Game, order: ReadonlyArray<Piece>): Game => {
	game.setGravity(DEFAULT_GRAVITY);
	game.load({ events: [], validate: true, queue: { pieces: order, mode: "fresh-bag" }, holdEnabled: true });

	return game;
};
