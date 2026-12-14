import { fitAfter } from "../../../../logic/search/fit";
import { searchQuadReady } from "../../../../logic/search/quad";
import type { SearchClient } from "../../../../models/SearchClient";

export const createLocalSearch = (): SearchClient => ({
	quadReady: (state, goal, rules, mover, budget) =>
		Promise.resolve(searchQuadReady(state, goal, rules, mover, budget)),
	fitAfter: (board, mino, pieces, rules, mover) => Promise.resolve(fitAfter(board, mino, pieces, rules, mover)),
});
