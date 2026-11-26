import { finesseSteps, Mino, type Placement } from "@tetris-trainer/game";
import type { Build, Position } from "../../models/Build";

export const J_POSITION: Placement = { mino: Mino.J, orientation: "spawn", column: 0, row: 0 };
export const O_POSITION: Placement = { mino: Mino.O, orientation: "spawn", column: 1, row: 1 };
export const L_POSITION: Placement = { mino: Mino.L, orientation: "reverse", column: 0, row: 2 };
export const Z_POSITION: Placement = { mino: Mino.Z, orientation: "spawn", column: 6, row: 0 };
export const T_POSITION: Placement = { mino: Mino.T, orientation: "left", column: 8, row: 0 };
export const S_POSITION: Placement = { mino: Mino.S, orientation: "spawn", column: 7, row: 2 };
export const I_UPRIGHT: Placement = { mino: Mino.I, orientation: "right", column: 3, row: 0 };

const POSITIONS: ReadonlyArray<Position> = [
	{ placement: J_POSITION, after: [], description: "Lay the J flat in the left corner." },
	{ placement: O_POSITION, after: [Mino.J], description: "Set the O on the J." },
	{ placement: L_POSITION, after: [Mino.J, Mino.O], description: "Lay the L upside down across the J and the O." },
	{
		placement: Z_POSITION,
		after: [],
		description: "Lay the Z flat on the floor at the right.",
		tuck: {
			under: [Mino.T],
			description: "Slide the Z under the T's nub.",
			keys: [
				...finesseSteps({ mino: Mino.Z, orientation: "spawn", column: Z_POSITION.column - 2 }),
				{ hold: "softDrop", frames: 20 },
				{ tap: "moveRight" },
				{ tap: "moveRight" },
				{ tap: "hardDrop" },
			],
		},
	},
	{ placement: T_POSITION, after: [], description: "Stand the T against the right wall." },
	{ placement: S_POSITION, after: [Mino.T], description: "Lay the S flat on the T." },
	{
		placement: I_UPRIGHT,
		after: [],
		description: "Stand the I upright beside the rectangle, because hold must keep another piece.",
	},
];

export const PCO_BUILD: Build = {
	positions: POSITIONS,
	optional: [Mino.I],
	keep: { piece: Mino.I, reason: "the I stays in hold for the perfect clear" },
	finish: "perfect-clear",
};
