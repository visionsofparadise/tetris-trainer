import { finesseSteps, Mino, type Placement } from "@tetris-trainer/game";
import type { Build, Position } from "../../models/Build";

export const J_POSITION: Placement = { mino: Mino.J, orientation: "left", column: 8, row: 0 };
export const I_POSITION: Placement = { mino: Mino.I, orientation: "spawn", column: 3, row: 0 };
export const S_POSITION: Placement = { mino: Mino.S, orientation: "spawn", column: 4, row: 1 };
export const Z_POSITION: Placement = { mino: Mino.Z, orientation: "left", column: 2, row: 0 };
export const O_POSITION: Placement = { mino: Mino.O, orientation: "spawn", column: 0, row: 0 };
export const L_ON_O: Placement = { mino: Mino.L, orientation: "right", column: 0, row: 2 };
export const L_ACROSS: Placement = { mino: Mino.L, orientation: "spawn", column: 0, row: 2 };
export const L_ON_S: Placement = { mino: Mino.L, orientation: "reverse", column: 4, row: 2 };
export const T_POSITION: Placement = { mino: Mino.T, orientation: "reverse", column: 6, row: 0 };

const POSITIONS: ReadonlyArray<Position> = [
	{ placement: J_POSITION, after: [], description: "Stand the J against the right wall." },
	{
		placement: I_POSITION,
		after: [],
		description: "Lay the I flat on the floor, left of the slot.",
		tuck: {
			under: [Mino.Z],
			description: "Slide the I under the Z.",
			keys: [
				...finesseSteps({ mino: Mino.I, orientation: "spawn", column: I_POSITION.column + 1 }),
				{ hold: "softDrop", frames: 20 },
				{ tap: "moveLeft" },
				{ tap: "hardDrop" },
			],
		},
	},
	{ placement: S_POSITION, after: [Mino.I], description: "Lay the S on the I, its top hanging over the slot." },
	{ placement: Z_POSITION, after: [], description: "Stand the Z upright at the I's left end." },
	{ placement: O_POSITION, after: [], description: "Put the O in the left corner." },
	{ placement: L_ON_O, after: [Mino.O], before: [Mino.T], description: "Stand the L upright on the O." },
	{
		placement: L_ACROSS,
		after: [Mino.Z, Mino.O],
		before: [Mino.T],
		description: "Lay the L flat across the Z and the O.",
	},
	{ placement: L_ON_S, after: [Mino.S], before: [Mino.T], description: "Lay the L upside down on the S." },
	{
		placement: T_POSITION,
		after: [Mino.J, Mino.I, Mino.S, Mino.Z, Mino.O],
		description: "Spin the T into the slot for a T-spin double.",
		keys: [
			{ tap: "rotateCCW" },
			{ tap: "moveRight" },
			{ tap: "moveRight" },
			{ tap: "moveRight" },
			{ tap: "moveRight" },
			{ hold: "softDrop", frames: 20 },
			{ tap: "rotateCCW" },
			{ tap: "hardDrop" },
		],
	},
];

export const TKI_MIRRORED_BUILD: Build = { positions: POSITIONS, optional: [Mino.L] };
