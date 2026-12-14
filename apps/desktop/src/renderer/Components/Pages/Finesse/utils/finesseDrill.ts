import { samePlacement, type Game, type Piece } from "@tetris-trainer/game";
import { loadGame } from "../../Drill/utils/loadGame";
import { randomSeed } from "../../Drill/utils/randomSeed";
import { roundEndingJudge } from "../../Drill/utils/roundEndingJudge";
import { findFault, wrongSpot, type Attempt } from "./faults";
import { pick } from "./pick";
import { FINESSE_PIECES, FINESSE_TARGETS, pieceSetup, targetPlacement } from "./targets";
import type { PieceTarget } from "../../../../logic/routes";
import type { DrillCallbacks, DrillJudgement, DrillLock, DrillRound } from "../../Drill/models/DrillCallbacks";
import type { MistakePolicy } from "../../Drill/models/MistakePolicy";
import type { Player } from "../../Drill/models/Player";

export interface FinesseState {
	readonly pieces: ReadonlyArray<Piece>;
	readonly target: PieceTarget;
	readonly seed: number;
	readonly combo: number;
	readonly best: number;
}

const MODULUS = 2147483647;

const MULTIPLIER = 16807;

const nextSeed = (seed: number): number => (seed * MULTIPLIER) % MODULUS;

const draw = (state: Omit<FinesseState, "target">): FinesseState => {
	const seed = nextSeed(state.seed);
	const pool = FINESSE_TARGETS.filter((target) => state.pieces.includes(target.mino));

	return { ...state, seed, target: pick(pool, seed / MODULUS) };
};

export const startFinesse = (pieces: ReadonlyArray<Piece>, seed: number): FinesseState =>
	draw({ pieces: pieces.length === 0 ? FINESSE_PIECES : pieces, seed, combo: 0, best: 0 });

export const togglePiece = (pieces: ReadonlyArray<Piece>, mino: Piece): ReadonlyArray<Piece> => {
	if (!pieces.includes(mino)) return FINESSE_PIECES.filter((piece) => piece === mino || pieces.includes(piece));

	return pieces.length === 1 ? pieces : pieces.filter((piece) => piece !== mino);
};

export const dealFinesse = (state: FinesseState, round: DrillRound): FinesseState =>
	round === "next" ? draw(state) : state;

export const loadFinesse = (game: Game, { target }: FinesseState): void => {
	loadGame(game, pieceSetup(target.mino));
};

export const judgeFinesse = (
	state: FinesseState,
	{ event: { placement, cells, inputs } }: DrillLock,
	player: Player,
): DrillJudgement<FinesseState> => {
	const { target } = state;
	const attempt: Attempt = { target, orientation: placement.orientation, presses: inputs };
	const fault = samePlacement(placement, targetPlacement(target))
		? findFault(attempt, player)
		: wrongSpot(attempt, player);

	if (fault === null) {
		const combo = state.combo + 1;

		return {
			ok: true,
			next: { ...state, combo, best: Math.max(state.best, combo) },
			isRoundOver: true,
			passed: null,
		};
	}

	return {
		ok: false,
		next: { ...state, combo: 0 },
		mistake: { ...fault, placed: cells, best: targetPlacement(target) },
	};
};

export const finesseCallbacks = (player: Player): DrillCallbacks<FinesseState> => ({
	deal: dealFinesse,
	load: loadFinesse,
	judge: roundEndingJudge((state, lock) => judgeFinesse(state, lock, player)),
});

export const FINESSE_POLICY: MistakePolicy<FinesseState> = {
	restart: () => null,
	reset: ({ pieces }) => startFinesse(pieces, randomSeed()),
	resumes: false,
};
