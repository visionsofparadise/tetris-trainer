import { DEMO_HANDLING, type ScriptStep } from "@tetris-trainer/game";
import { randomSeed } from "../../utils/randomSeed";
import { targetRound, type FamilyId } from "./families";
import { goalName } from "./goal";
import { passingMove, roundGame, roundMarks } from "./targetDrill";
import type { BoardMark } from "../../../../../Play/Board";
import type { Player } from "../../models/Player";
import type { WatchDeal } from "../../utils/drillWatch";

export interface TargetWatchRound {
	readonly marks: ReadonlyArray<BoardMark>;
	readonly narration: ReadonlyArray<string>;
}

const DEMO_PLAYER: Player = { handling: DEMO_HANDLING, allow180: false };

const FIRST_WAIT = 30;

const KEY_WAIT = 14;

const DROP_WAIT = 24;

const KEY_WORDS: Readonly<Record<string, string>> = {
	moveLeft: "←",
	moveRight: "→",
	rotateCW: "Turn CW",
	rotateCCW: "Turn CCW",
	rotate180: "Turn 180",
	softDrop: "Soft drop",
	hardDrop: "Hard drop",
};

const stepWord = (step: ScriptStep): string => {
	if ("das" in step) return `DAS ${KEY_WORDS[step.das] ?? step.das}`;

	if ("tap" in step)
		return step.tap.startsWith("move") ? `Tap ${KEY_WORDS[step.tap]}` : (KEY_WORDS[step.tap] ?? step.tap);

	if ("hold" in step) return KEY_WORDS[step.hold] ?? step.hold;

	return "";
};

const timedKeys = (keys: ReadonlyArray<ScriptStep>): Array<ScriptStep> =>
	keys.map((step, index) => ({
		...step,
		wait: index === 0 ? FIRST_WAIT : index === keys.length - 1 ? DROP_WAIT : KEY_WAIT,
	}));

export const targetWatch = (family: FamilyId): WatchDeal<TargetWatchRound> => {
	const round = targetRound(family, randomSeed());
	const keys = passingMove(round, DEMO_PLAYER)?.keys ?? [{ tap: "hardDrop" }];
	const turn = { steps: timedKeys(keys), line: null };

	return {
		round: { marks: roundMarks(round), narration: [goalName(round.goal, round.mino), ...keys.map(stepWord)] },
		game: roundGame(round, DEMO_HANDLING),
		locks: 1,
		play: () => Promise.resolve(turn),
	};
};
