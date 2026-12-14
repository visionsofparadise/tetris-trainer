import { samePlacement, type Piece, type Placement, type ScriptStep } from "@tetris-trainer/game";
import { Fragment, type ReactNode } from "react";
import { PieceGlyph } from "../../../Board/Pieces/Glyph";
import type { Position, Build } from "../models/Build";

const NEXT_BAG = "next-bag";

type Hand = Piece | typeof NEXT_BAG;

export interface PlanState {
	readonly order: ReadonlyArray<Piece>;
	readonly drawn: number;
	readonly current: Hand;
	readonly hold: Hand | null;
	readonly holdLocked: boolean;
	readonly placed: ReadonlyArray<Piece>;
}

export type Decision =
	| {
			readonly kind: "place";
			readonly position: Position;
			readonly reason: ReactNode;
			readonly keys?: ReadonlyArray<ScriptStep>;
	  }
	| { readonly kind: "hold"; readonly reason: ReactNode };

export type Move = { readonly kind: "place"; readonly placement: Placement } | { readonly kind: "hold" };

export type MistakeKind = "placement" | "order" | "dead-end" | "hold" | "next-bag" | "impossible";

export interface Mistake {
	readonly kind: MistakeKind;
	readonly detail?: ReactNode;
	readonly best: Decision | null;
}

export type Verdict = { readonly ok: true; readonly next: PlanState } | ({ readonly ok: false } & Mistake);

const name = (hand: Hand): ReactNode => (hand === NEXT_BAG ? "next bag's piece" : <PieceGlyph mino={hand} />);

const list = (pieces: ReadonlyArray<Piece>, article = "the"): ReactNode =>
	pieces.map((piece, index) => (
		<Fragment key={piece}>
			{index === 0 ? "" : index === pieces.length - 1 ? " and " : ", "}
			{index === 0 ? article : "the"} {name(piece)}
		</Fragment>
	));

const requiredPieces = ({ positions, optional }: Build): Array<Piece> => [
	...new Set(positions.map(({ placement }) => placement.mino).filter((mino) => !optional.includes(mino))),
];

export const pieceCount = (build: Build): number => requiredPieces(build).length;

export const placedCount = (build: Build, { placed }: PlanState): number =>
	requiredPieces(build).filter((piece) => placed.includes(piece)).length;

const positionsOf = ({ positions }: Build, hand: Hand): Array<Position> =>
	positions.filter(({ placement }) => placement.mino === hand);

const missing = (position: Position, placed: ReadonlyArray<Piece>): Array<Piece> =>
	position.after.filter((piece) => !placed.includes(piece));

const isOpen = (position: Position, placed: ReadonlyArray<Piece>): boolean =>
	!position.before?.some((piece) => placed.includes(piece));

const draw = ({ order, drawn }: PlanState): Pick<PlanState, "current" | "drawn"> => {
	const next = order[drawn];

	return next === undefined ? { current: NEXT_BAG, drawn } : { current: next, drawn: drawn + 1 };
};

export const startState = (order: ReadonlyArray<Piece>): PlanState => ({
	order,
	drawn: 1,
	current: order[0] ?? NEXT_BAG,
	hold: null,
	holdLocked: false,
	placed: [],
});

export const afterPlace = (state: PlanState, piece: Piece): PlanState => ({
	...state,
	...draw(state),
	placed: [...state.placed, piece],
	holdLocked: false,
});

export const afterHold = (state: PlanState): PlanState =>
	state.hold === null
		? { ...state, ...draw(state), hold: state.current, holdLocked: true }
		: { ...state, current: state.hold, hold: state.current, holdLocked: true };

export const isComplete = (build: Build, state: PlanState): boolean => placedCount(build, state) === pieceCount(build);

const isKept = ({ keep }: Build, { placement }: Position): boolean => placement.mino === keep?.piece;

const readyPositions = (build: Build, { current, placed }: PlanState, allowKept = true): Array<Position> =>
	current === NEXT_BAG || placed.includes(current)
		? []
		: positionsOf(build, current).filter(
				(position) =>
					(allowKept || !isKept(build, position)) &&
					isOpen(position, placed) &&
					missing(position, placed).length === 0,
			);

const whyNotNow = (build: Build, { current, placed }: PlanState): ReactNode => {
	if (current === NEXT_BAG) return "this piece belongs to the next bag";

	const [closest] = positionsOf(build, current).sort(
		(first, second) => missing(first, placed).length - missing(second, placed).length,
	);
	const needs = closest === undefined ? [] : missing(closest, placed);

	if (needs.length === 0) return <>placing the {name(current)} now leaves no way to finish</>;

	return (
		<>
			the {name(current)} needs {list(needs)} placed first
		</>
	);
};

const placeDecision = (position: Position, placed: ReadonlyArray<Piece>): Decision => {
	const { tuck } = position;

	return tuck?.under.some((piece) => placed.includes(piece))
		? { kind: "place", position, reason: tuck.description, keys: tuck.keys }
		: { kind: "place", position, reason: position.description, keys: position.keys };
};

const holdDecision = (build: Build, state: PlanState): Decision => {
	const why = state.current === build.keep?.piece ? build.keep.reason : whyNotNow(build, state);

	return {
		kind: "hold",
		reason:
			state.hold === null ? (
				<>
					Hold the {name(state.current)}: {why}.
				</>
			) : (
				<>
					Swap the {name(state.current)} into hold and take out the {name(state.hold)}: {why}.
				</>
			),
	};
};

const search = (build: Build, state: PlanState, allowHold: boolean, allowKept: boolean): Array<Decision> | null => {
	if (isComplete(build, state)) return [];

	for (const position of readyPositions(build, state, allowKept)) {
		const rest = search(build, afterPlace(state, position.placement.mino), allowHold, allowKept);

		if (rest) return [placeDecision(position, state.placed), ...rest];
	}

	if (!allowHold || state.holdLocked) return null;

	const rest = search(build, afterHold(state), allowHold, allowKept);

	return rest ? [holdDecision(build, state), ...rest] : null;
};

const canKeep = (build: Build, state: PlanState): boolean =>
	build.keep === undefined || search(build, state, true, false) !== null;

export const plan = (build: Build, state: PlanState, allowHold = true): Array<Decision> | null =>
	search(build, state, allowHold, !canKeep(build, state));

const earlyPieces = (build: Build, order: ReadonlyArray<Piece>): Array<Piece> =>
	order.filter((piece, index) =>
		positionsOf(build, piece).every((position) => missing(position, order.slice(0, index)).length > 0),
	);

export const impossibleReason = (build: Build, order: ReadonlyArray<Piece>): ReactNode => (
	<>
		{list(earlyPieces(build, order), "The")} come before the pieces they need, and hold can only keep one piece
		waiting at a time.
	</>
);

const earlyNote = (build: Build, order: ReadonlyArray<Piece>): ReactNode => (
	<>{list(earlyPieces(build, order), "The")} come early.</>
);

const mistake = (build: Build, state: PlanState, kind: MistakeKind, detail?: ReactNode): Verdict => ({
	ok: false,
	kind,
	detail,
	best: plan(build, state)?.[0] ?? null,
});

const judgePlace = (build: Build, state: PlanState, placement: Placement): Verdict => {
	const { current, placed } = state;

	if (current === NEXT_BAG) {
		const stand = { ...state, current: placement.mino };

		return readyPositions(build, stand).length > 0
			? judgePlace(build, stand, placement)
			: mistake(build, state, "next-bag");
	}

	const matches = positionsOf(build, current).filter((candidate) => samePlacement(candidate.placement, placement));
	const position = matches.find((candidate) => missing(candidate, placed).length === 0) ?? matches[0];

	if (position === undefined) return mistake(build, state, "placement");

	const needs = missing(position, placed);

	if (needs.length > 0) return mistake(build, state, "order", <>Needs {list(needs)} first.</>);

	if (isKept(build, position) && canKeep(build, state))
		return mistake(build, state, "hold", <>The {name(current)} goes here only when hold must keep another piece.</>);

	const next = afterPlace(state, current);

	return plan(build, next) ? { ok: true, next } : mistake(build, state, "dead-end");
};

export const judge = (build: Build, state: PlanState, move: Move): Verdict => {
	if (plan(build, state) === null)
		return { ok: false, kind: "impossible", detail: earlyNote(build, state.order), best: null };

	if (move.kind === "place") return judgePlace(build, state, move.placement);

	const next = afterHold(state);

	if (plan(build, next) === null) return mistake(build, state, "hold");

	return build.keep && canKeep(build, state) && !canKeep(build, next)
		? mistake(build, state, "hold", <>Holding now leaves no way to keep the {name(build.keep.piece)} in hold.</>)
		: { ok: true, next };
};
