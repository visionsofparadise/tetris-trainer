import { Mino, type Placement } from "@tetris-trainer/game";
import { routeSteps } from "../../../../../logic/routes";
import { IGlyph, JGlyph, LGlyph, OGlyph, SGlyph, TGlyph, ZGlyph } from "../../../../Board/Pieces/Glyphs";
import type { Build, Position } from "../../models/Build";

export const L_POSITION: Placement = { mino: Mino.L, orientation: "right", column: 0, row: 0 };
export const I_POSITION: Placement = { mino: Mino.I, orientation: "spawn", column: 3, row: 0 };
export const Z_POSITION: Placement = { mino: Mino.Z, orientation: "spawn", column: 3, row: 1 };
export const S_POSITION: Placement = { mino: Mino.S, orientation: "right", column: 6, row: 0 };
export const O_POSITION: Placement = { mino: Mino.O, orientation: "spawn", column: 8, row: 0 };
export const J_ON_O: Placement = { mino: Mino.J, orientation: "left", column: 8, row: 2 };
export const J_ACROSS: Placement = { mino: Mino.J, orientation: "spawn", column: 7, row: 2 };
export const J_ON_Z: Placement = { mino: Mino.J, orientation: "reverse", column: 3, row: 2 };
export const T_POSITION: Placement = { mino: Mino.T, orientation: "reverse", column: 1, row: 0 };

const POSITIONS: ReadonlyArray<Position> = [
	{
		placement: L_POSITION,
		after: [],
		description: (
			<>
				Stand the <LGlyph /> against the left wall.
			</>
		),
	},
	{
		placement: I_POSITION,
		after: [],
		description: (
			<>
				Lay the <IGlyph /> flat on the floor, right of the slot.
			</>
		),
		tuck: {
			under: [Mino.S],
			description: (
				<>
					Slide the <IGlyph /> under the <SGlyph />.
				</>
			),
			keys: [
				...routeSteps({ mino: Mino.I, orientation: "spawn", column: I_POSITION.column - 1 }),
				{ hold: "softDrop", frames: 20 },
				{ tap: "moveRight" },
				{ tap: "hardDrop" },
			],
		},
	},
	{
		placement: Z_POSITION,
		after: [Mino.I],
		description: (
			<>
				Lay the <ZGlyph /> on the <IGlyph />, its top hanging over the slot.
			</>
		),
	},
	{
		placement: S_POSITION,
		after: [],
		description: (
			<>
				Stand the <SGlyph /> upright at the <IGlyph />
				's right end.
			</>
		),
	},
	{
		placement: O_POSITION,
		after: [],
		description: (
			<>
				Put the <OGlyph /> in the right corner.
			</>
		),
	},
	{
		placement: J_ON_O,
		after: [Mino.O],
		before: [Mino.T],
		description: (
			<>
				Stand the <JGlyph /> upright on the <OGlyph />.
			</>
		),
	},
	{
		placement: J_ACROSS,
		after: [Mino.S, Mino.O],
		before: [Mino.T],
		description: (
			<>
				Lay the <JGlyph /> flat across the <SGlyph /> and the <OGlyph />.
			</>
		),
	},
	{
		placement: J_ON_Z,
		after: [Mino.Z],
		before: [Mino.T],
		description: (
			<>
				Lay the <JGlyph /> upside down on the <ZGlyph />.
			</>
		),
	},
	{
		placement: T_POSITION,
		after: [Mino.L, Mino.I, Mino.Z, Mino.S, Mino.O],
		description: (
			<>
				Spin the <TGlyph /> into the slot for a T-spin double.
			</>
		),
		keys: [
			{ tap: "rotateCW" },
			{ tap: "moveLeft" },
			{ tap: "moveLeft" },
			{ tap: "moveLeft" },
			{ hold: "softDrop", frames: 20 },
			{ tap: "rotateCW" },
			{ tap: "hardDrop" },
		],
	},
];

export const TKI_BUILD: Build = { positions: POSITIONS, optional: [Mino.J] };
