import { isPiece, type Game, type Mino, type Piece } from "@tetris-trainer/game";
import { NEXT_COUNT } from "../../utils/gameLayout";
import { simBoardOf } from "./sim/simBoard";
import type { SearchState } from "./searchState";

const pieceOf = (mino: Mino): Piece => {
	if (!isPiece(mino)) throw new Error(`The search reads tetrominoes only, not ${mino}`);

	return mino;
};

export const searchStateOf = (game: Game): SearchState => {
	const { held } = game;

	return {
		board: simBoardOf(game.board),
		current: pieceOf(game.falling.mino),
		hold: held === null ? null : pieceOf(held),
		holdEnabled: game.isHoldEnabled,
		holdLocked: game.isHoldLocked,
		queue: game.next.slice(0, NEXT_COUNT).map(pieceOf),
	};
};
