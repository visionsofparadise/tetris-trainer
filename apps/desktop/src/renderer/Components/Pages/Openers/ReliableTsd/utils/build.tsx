import { Mino, type Placement, type ScriptStep } from "@tetris-trainer/game";
import { routeSteps } from "../../../../../logic/routes";
import { IGlyph, JGlyph, LGlyph, OGlyph, SGlyph, TGlyph, ZGlyph } from "../../../../Board/Pieces/Glyphs";
import type { Build, Position } from "../../models/Build";

export const O_POSITION: Placement = { mino: Mino.O, orientation: "spawn", column: 0, row: 0 };
export const L_POSITION: Placement = { mino: Mino.L, orientation: "reverse", column: 2, row: 0 };
export const I_POSITION: Placement = { mino: Mino.I, orientation: "spawn", column: 3, row: 0 };
export const S_POSITION: Placement = { mino: Mino.S, orientation: "right", column: 4, row: 1 };
export const J_POSITION: Placement = { mino: Mino.J, orientation: "left", column: 8, row: 0 };
export const Z_POSITION: Placement = { mino: Mino.Z, orientation: "right", column: 8, row: 2 };
export const T_POSITION: Placement = { mino: Mino.T, orientation: "reverse", column: 6, row: 0 };

const SOFT_DROP: ScriptStep = { hold: "softDrop", frames: 20 };

const POSITIONS: ReadonlyArray<Position> = [
	{
		placement: O_POSITION,
		after: [],
		description: (
			<>
				Put the <OGlyph /> in the left corner.
			</>
		),
	},
	{
		placement: L_POSITION,
		after: [],
		before: [Mino.S],
		description: (
			<>
				Lay the <LGlyph /> flat, its foot down beside the <OGlyph />.
			</>
		),
	},
	{
		placement: L_POSITION,
		after: [Mino.S],
		before: [Mino.O],
		description: (
			<>
				Slide the <LGlyph /> in from the left wall, under the <SGlyph />.
			</>
		),
		keys: [
			...routeSteps({ mino: Mino.L, orientation: "reverse", column: 0 }),
			SOFT_DROP,
			{ tap: "moveRight" },
			{ tap: "moveRight" },
			{ tap: "hardDrop" },
		],
	},
	{
		placement: L_POSITION,
		after: [Mino.S, Mino.O],
		description: (
			<>
				Stand the <LGlyph /> on the <IGlyph />, then spin it clockwise under the <SGlyph />.
			</>
		),
		keys: [
			{ tap: "rotateCW" },
			{ tap: "moveLeft" },
			{ tap: "moveLeft" },
			SOFT_DROP,
			{ tap: "rotateCW" },
			{ tap: "hardDrop" },
		],
	},
	{
		placement: I_POSITION,
		after: [],
		before: [Mino.L],
		description: (
			<>
				Lay the <IGlyph /> flat on the floor, right of the <LGlyph />.
			</>
		),
	},
	{
		placement: I_POSITION,
		after: [Mino.L],
		before: [Mino.J],
		description: (
			<>
				Slide the <IGlyph /> in from the right wall, under the <LGlyph />.
			</>
		),
		keys: [
			...routeSteps({ mino: Mino.I, orientation: "spawn", column: 6 }),
			SOFT_DROP,
			{ tap: "moveLeft" },
			{ tap: "moveLeft" },
			{ tap: "moveLeft" },
			{ tap: "hardDrop" },
		],
	},
	{
		placement: I_POSITION,
		after: [Mino.L, Mino.J],
		description: (
			<>
				Drop the <IGlyph /> upright into the slot, then spin it counterclockwise under the <LGlyph />.
			</>
		),
		keys: [
			{ tap: "rotateCCW" },
			{ tap: "moveRight" },
			{ tap: "moveRight" },
			{ tap: "moveRight" },
			SOFT_DROP,
			{ tap: "rotateCCW" },
			{ tap: "moveLeft" },
			{ tap: "hardDrop" },
		],
	},
	{
		placement: S_POSITION,
		after: [Mino.I],
		description: (
			<>
				Stand the <SGlyph /> upright on the <IGlyph />.
			</>
		),
	},
	{
		placement: S_POSITION,
		after: [Mino.L],
		description: (
			<>
				Stand the <SGlyph /> upright on the <LGlyph />.
			</>
		),
	},
	{
		placement: J_POSITION,
		after: [],
		description: (
			<>
				Stand the <JGlyph /> against the right wall.
			</>
		),
	},
	{
		placement: Z_POSITION,
		after: [Mino.J],
		description: (
			<>
				Stand the <ZGlyph /> on the <JGlyph />, its bottom hanging over the slot.
			</>
		),
	},
	{
		placement: T_POSITION,
		after: [Mino.O, Mino.L, Mino.I, Mino.S, Mino.J, Mino.Z],
		description: (
			<>
				Spin the <TGlyph /> into the slot for a T-spin double.
			</>
		),
		keys: [
			{ tap: "rotateCW" },
			{ tap: "moveRight" },
			{ tap: "moveRight" },
			SOFT_DROP,
			{ tap: "rotateCW" },
			{ tap: "hardDrop" },
		],
	},
];

export const RELIABLE_TSD_BUILD: Build = { positions: POSITIONS, optional: [] };
