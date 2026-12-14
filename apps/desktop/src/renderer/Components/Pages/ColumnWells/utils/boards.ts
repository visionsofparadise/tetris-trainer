import { DEFAULT_CONFIG, Game, Mino, type GameEvent, type GameStart, type Piece } from "@tetris-trainer/game";
import { WELLS_GRAVITY } from "./rules";

export interface WellsOpening {
	readonly board: ReadonlyArray<GameEvent>;
	readonly queue: ReadonlyArray<Piece>;
	readonly seed: number;
}

const MODULUS = 2147483647;

const MULTIPLIER = 16807;

export const nextSeed = (seed: number): number => (seed * MULTIPLIER) % MODULUS;

const wellsSetup = ({ board, queue, seed }: WellsOpening): GameStart => ({
	events: board,
	validate: false,
	queue: { pieces: queue, mode: queue.length > 0 ? "any" : "fresh-bag" },
	holdEnabled: true,
	seed,
});

export const loadOpening = (game: Game, opening: WellsOpening): Game => {
	game.setGravity(WELLS_GRAVITY);
	game.load(wellsSetup(opening));

	return game;
};

const SKEW_PIECES: ReadonlyArray<Mino> = [Mino.S, Mino.Z];

const opensSkewed = (opening: WellsOpening): boolean => {
	const game = loadOpening(new Game(DEFAULT_CONFIG.handling, opening.seed), opening);

	return [game.falling.mino, ...game.next.slice(0, 1)].every((mino) => SKEW_PIECES.includes(mino));
};

export const emptyOpening = (seed: number): WellsOpening => {
	let opening: WellsOpening = { board: [], queue: [], seed };

	while (opensSkewed(opening)) opening = { ...opening, seed: nextSeed(opening.seed) };

	return opening;
};
