import {
	Game,
	Mino,
	ORIENTATIONS,
	placementCells,
	ROTATION_KEYS,
	type Block,
	type GameKey,
	type Handling,
	type Piece,
	type Placement,
	type ScriptStep,
} from "@tetris-trainer/game";
import { cellsKey } from "../../../../utils/cells";
import { loadRound } from "./loadRound";
import type { TargetRound } from "./families";
import type { Move } from "../../../../logic/search/moves";

const FRAME_LIMIT = 900;

const stepKey = (step: ScriptStep): GameKey | null => {
	if ("tap" in step) return step.tap;

	if ("hold" in step) return step.hold;

	if ("press" in step) return step.press;

	return null;
};

type TurnKey = "rotateCW" | "rotateCCW" | "rotate180";

export interface TurnSpot {
	readonly placement: Placement;
	readonly turn: TurnKey;
}

const QUARTERS: Record<TurnKey, number> = { rotateCW: 1, rotateCCW: 3, rotate180: 2 };

const TURN_WORDS: Record<TurnKey, string> = {
	rotateCW: "clockwise",
	rotateCCW: "counter-clockwise",
	rotate180: "180",
};

const isTurnKey = (key: GameKey | null): key is TurnKey => key !== null && ROTATION_KEYS.includes(key);

const placementOf = (mino: Piece, cells: ReadonlyArray<Block>, quarters: number): Placement | null => {
	const orientation = ORIENTATIONS[quarters % ORIENTATIONS.length];

	if (orientation === undefined) return null;

	const placement: Placement = {
		mino,
		orientation,
		column: Math.min(...cells.map(([x]) => x)),
		row: Math.min(...cells.map(([, y]) => y)),
	};

	return cellsKey(placementCells(placement)) === cellsKey(cells) ? placement : null;
};

const LOOK_ALIKE_UPRIGHTS: ReadonlyArray<Piece> = [Mino.S, Mino.Z, Mino.I];

const UPRIGHT_ENTRIES: Partial<Record<Placement["orientation"], TurnKey>> = { right: "rotateCW", left: "rotateCCW" };

export const turnDetail = ({ placement: { mino, orientation }, turn }: TurnSpot): string => {
	const last = TURN_WORDS[turn];
	const entry = UPRIGHT_ENTRIES[orientation];

	if (entry !== undefined && LOOK_ALIKE_UPRIGHTS.includes(mino))
		return `Stand it up ${TURN_WORDS[entry]} at the green spot, then turn ${last}.`;

	return `Turn ${last} from the green spot.`;
};

export const turnSpot = (round: TargetRound, move: Move, handling: Handling): TurnSpot | null => {
	const turnKeys = move.keys.map(stepKey).filter(isTurnKey);
	const turns = turnKeys.length;
	const turn = turnKeys.at(-1);

	if (turn === undefined) return null;

	const quarters = turnKeys.slice(0, -1).reduce((sum, key) => sum + QUARTERS[key], 0);

	const game = loadRound(new Game(handling), round);
	let seen = 0;
	let spot: TurnSpot | null = null;

	game.on("input", ({ type, key }) => {
		if (type !== "keydown" || !ROTATION_KEYS.includes(key)) return;

		seen++;

		if (seen < turns) return;

		const placement = placementOf(round.mino, game.falling.blocks, quarters);

		spot = placement === null ? null : { placement, turn };
	});
	game.input(move.keys);

	for (let frame = 0; frame < FRAME_LIMIT && seen < turns; frame++) game.step();

	return spot;
};
