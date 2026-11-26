import { BOARD_COLUMNS } from "../engineOptions";
import { BAG, type Piece } from "../pieces";
import { BOARD_ROWS, lockCells, type SimBoard } from "../sim/simBoard";
import { generateMoves, type Move, type Mover, type MoveRules } from "./moves";
import type { RouteStep, SearchBudget, SearchResult, SearchState } from "./searchState";

interface Step {
	readonly kind: RouteStep["kind"];
	readonly piece: Piece;
	readonly hold: number;
	readonly next: number;
}

interface Child {
	readonly step: Step;
	readonly move: Move;
	readonly board: SimBoard;
	readonly height: number;
}

interface Search {
	readonly rules: MoveRules;
	readonly mover: Mover;
	readonly sequence: ReadonlyArray<Piece>;
	readonly holdEnabled: boolean;
	readonly holdLocked: boolean;
	readonly nodeLimit: number;
	readonly deadline: number;
	readonly failed: Set<string>;
	nodes: number;
	exhausted: boolean;
}

const CELLS_PER_PIECE = 4;

const NO_HOLD = BAG.length;

const UNKNOWN_HOLD = BAG.length + 1;

const cellCount = (mask: number): number => {
	let count = 0;

	for (let rest = mask; rest !== 0; rest &= rest - 1) count++;

	return count;
};

const filledCells = (board: SimBoard): number => board.rows.reduce((total, row) => total + cellCount(row), 0);

const topRow = (board: SimBoard): number => {
	for (let y = BOARD_ROWS - 1; y >= 0; y--) if ((board.rows[y] ?? 0) !== 0) return y + 1;

	return 0;
};

export const perfectClearHeight = (board: SimBoard): number | null => {
	const filled = filledCells(board);

	for (let height = topRow(board); height <= topRow(board) + CELLS_PER_PIECE; height++)
		if ((height * BOARD_COLUMNS - filled) % CELLS_PER_PIECE === 0) return height;

	return null;
};

const emptyBelow = (board: SimBoard, height: number): number => height * BOARD_COLUMNS - filledCells(board);

const isEmpty = (board: SimBoard): boolean => board.rows.every((row) => row === 0);

const stepsOf = (search: Search, hold: number, next: number): Array<Step> => {
	const { sequence } = search;
	const current = sequence[next];
	const steps: Array<Step> = [];

	if (current !== undefined) steps.push({ kind: "place", piece: current, hold, next: next + 1 });

	if (!search.holdEnabled || (next === 0 && search.holdLocked)) return steps;

	const held = BAG[hold];
	const currentCode = current === undefined ? UNKNOWN_HOLD : BAG.indexOf(current);

	if (held !== undefined && held !== current)
		steps.push({ kind: "hold", piece: held, hold: currentCode, next: next + 1 });

	const following = sequence[next + 1];

	if (hold === NO_HOLD && current !== undefined && following !== undefined)
		steps.push({ kind: "hold", piece: following, hold: currentCode, next: next + 2 });

	return steps;
};

const childrenOf = (
	search: Search,
	board: SimBoard,
	height: number,
	hold: number,
	next: number,
): Array<Child> | null => {
	const children: Array<Child> = [];

	for (const step of stepsOf(search, hold, next)) {
		if (search.nodes >= search.nodeLimit || performance.now() > search.deadline) {
			search.exhausted = true;

			return null;
		}

		search.nodes++;

		for (const move of generateMoves(board, step.piece, { ...search.rules, ceiling: height }, search.mover)) {
			const lock = lockCells(board, move.cells, move.spin);

			children.push({ step, move, board: lock.board, height: height - lock.lines });
		}
	}

	return children;
};

const keyOf = (board: SimBoard, height: number, hold: number, next: number): string =>
	`${String.fromCharCode(...board.rows.subarray(0, height))}|${height}|${hold}|${next}`;

const available = (search: Search, hold: number, next: number): number =>
	search.sequence.length - next + (search.holdEnabled && hold < NO_HOLD ? 1 : 0);

const reaches = (search: Search, board: SimBoard, height: number, hold: number, next: number): boolean => {
	if (isEmpty(board)) return true;

	if (height <= 0 || emptyBelow(board, height) / CELLS_PER_PIECE > available(search, hold, next)) return false;

	const key = keyOf(board, height, hold, next);

	if (search.failed.has(key)) return false;

	const children = childrenOf(search, board, height, hold, next);

	if (!children) return false;

	for (const child of children) {
		if (reaches(search, child.board, child.height, child.step.hold, child.step.next)) return true;

		if (search.exhausted) return false;
	}

	search.failed.add(key);

	return false;
};

const searchOf = (state: SearchState, rules: MoveRules, mover: Mover, budget: SearchBudget): Search => ({
	rules,
	mover,
	sequence: [state.current, ...state.queue],
	holdEnabled: state.holdEnabled,
	holdLocked: state.holdLocked,
	nodeLimit: budget.nodes,
	deadline: budget.deadlineMs === null ? Infinity : performance.now() + budget.deadlineMs,
	failed: new Set(),
	nodes: 0,
	exhausted: false,
});

const holdCode = (state: SearchState): number => (state.hold === null ? NO_HOLD : BAG.indexOf(state.hold));

const heightWithin = (board: SimBoard, rows: number): number | null => {
	const height = perfectClearHeight(board);

	return height !== null && height <= rows ? height : null;
};

export const searchPerfectClear = (
	state: SearchState,
	rows: number,
	rules: MoveRules,
	mover: Mover,
	budget: SearchBudget,
): SearchResult => {
	const search = searchOf(state, rules, mover, budget);
	const height = heightWithin(state.board, rows);
	const hold = holdCode(state);

	if (height === null) return { kind: "beyond", nodes: 0 };

	const locks = emptyBelow(state.board, height) / CELLS_PER_PIECE;

	if (locks > Math.min(budget.depth, available(search, hold, 0))) return { kind: "beyond", nodes: 0 };

	const children = childrenOf(search, state.board, height, hold, 0);

	if (!children) return { kind: "unknown", nodes: search.nodes };

	const firstSteps: Array<RouteStep> = [];

	for (const child of children) {
		if (reaches(search, child.board, child.height, child.step.hold, child.step.next))
			firstSteps.push({ kind: child.step.kind, move: child.move });

		if (search.exhausted) return { kind: "unknown", nodes: search.nodes };
	}

	return firstSteps.length > 0
		? { kind: "reached", locks, firstSteps, nodes: search.nodes }
		: { kind: "beyond", nodes: search.nodes };
};

export const routePerfectClear = (
	state: SearchState,
	rows: number,
	rules: MoveRules,
	mover: Mover,
	budget: SearchBudget,
): Array<RouteStep> | null => {
	const search = searchOf(state, rules, mover, budget);
	const route: Array<RouteStep> = [];
	let board = state.board;
	let height = heightWithin(board, rows);
	let hold = holdCode(state);
	let next = 0;

	if (height === null) return null;

	while (!isEmpty(board)) {
		const children = childrenOf(search, board, height, hold, next);
		const child = children?.find((candidate) =>
			reaches(search, candidate.board, candidate.height, candidate.step.hold, candidate.step.next),
		);

		if (!child || search.exhausted) return null;

		route.push({ kind: child.step.kind, move: child.move });
		({ board, height } = child);
		({ hold, next } = child.step);
	}

	return route;
};
