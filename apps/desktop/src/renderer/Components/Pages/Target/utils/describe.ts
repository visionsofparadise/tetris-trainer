import { hasSoftDrop, passingMoves } from "./goal";
import { callOf, playerMoves } from "./judge";
import { roundBoard } from "./loadRound";
import { passingMove, type TargetState } from "./targetDrill";
import type { TargetRound } from "./families";
import type { Move } from "../../../../logic/search/moves";
import type { Player } from "../../Drill/models/Player";

const missingMove = (round: TargetRound, player: Player): Move | null => {
	const moves = playerMoves(roundBoard(round), round, player);
	const passing = passingMoves(round.goal, moves);
	const fails = moves.filter(
		(move) => callOf(round.goal, { ...move, softDropped: hasSoftDrop(move.keys) }, passing) !== null,
	);

	return fails.find((move) => move.lines === 0) ?? fails[0] ?? null;
};

export const describeTarget = ({ stage, round, streak }: TargetState, player: Player): string =>
	JSON.stringify({
		stage: stage.id,
		family: round.family,
		seed: round.seed,
		goal: round.goal,
		streak,
		pass: passingMove(round, player)?.keys ?? [],
		miss: missingMove(round, player)?.keys ?? [],
	});
