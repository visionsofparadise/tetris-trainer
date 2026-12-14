import { Mino, type Placement } from "@tetris-trainer/game";
import { IGlyph, JGlyph, LGlyph, OGlyph, SGlyph, TGlyph, ZGlyph } from "../../../../Board/Pieces/Glyphs";
import type { Build, Position } from "../../models/Build";

export const S_POSITION: Placement = { mino: Mino.S, orientation: "right", column: 0, row: 0 };
export const Z_POSITION: Placement = { mino: Mino.Z, orientation: "spawn", column: 1, row: 1 };
export const J_POSITION: Placement = { mino: Mino.J, orientation: "spawn", column: 5, row: 0 };
export const O_POSITION: Placement = { mino: Mino.O, orientation: "spawn", column: 7, row: 1 };
export const L_POSITION: Placement = { mino: Mino.L, orientation: "left", column: 5, row: 1 };
export const I_POSITION: Placement = { mino: Mino.I, orientation: "right", column: 9, row: 0 };
export const T_POSITION: Placement = { mino: Mino.T, orientation: "reverse", column: 3, row: 1 };

const POSITIONS: ReadonlyArray<Position> = [
	{
		placement: S_POSITION,
		after: [],
		description: (
			<>
				Stand the <SGlyph /> upright against the left wall.
			</>
		),
	},
	{
		placement: Z_POSITION,
		after: [Mino.S],
		description: (
			<>
				Lay the <ZGlyph /> flat on the <SGlyph />.
			</>
		),
	},
	{
		placement: J_POSITION,
		after: [],
		description: (
			<>
				Lay the <JGlyph /> flat on the floor, right of the slot.
			</>
		),
	},
	{
		placement: O_POSITION,
		after: [Mino.J],
		description: (
			<>
				Rest the <OGlyph /> on the <JGlyph />
				's right end.
			</>
		),
	},
	{
		placement: L_POSITION,
		after: [Mino.J],
		description: (
			<>
				Stand the <LGlyph /> on the <JGlyph />, its hook over the slot.
			</>
		),
	},
	{
		placement: I_POSITION,
		after: [],
		description: (
			<>
				Stand the <IGlyph /> upright against the right wall.
			</>
		),
	},
	{
		placement: T_POSITION,
		after: [Mino.S, Mino.Z, Mino.J, Mino.O, Mino.L, Mino.I],
		description: (
			<>
				Spin the <TGlyph /> into the slot for a T-spin double.
			</>
		),
		keys: [{ tap: "rotateCCW" }, { hold: "softDrop", frames: 20 }, { tap: "rotateCCW" }, { tap: "hardDrop" }],
	},
];

export const PELICAN_BUILD: Build = { positions: POSITIONS, optional: [] };
