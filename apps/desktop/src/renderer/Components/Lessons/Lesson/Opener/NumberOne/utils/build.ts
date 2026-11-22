import { Mino, type Placement } from "@tetris-trainer/game";
import type { Build, Position } from "../../models/Build";

export const J_POSITION: Placement = { mino: Mino.J, orientation: "reverse", column: 0, row: 0 };
export const I_POSITION: Placement = { mino: Mino.I, orientation: "spawn", column: 0, row: 2 };
export const O_POSITION: Placement = { mino: Mino.O, orientation: "spawn", column: 5, row: 0 };
export const L_POSITION: Placement = { mino: Mino.L, orientation: "left", column: 4, row: 2 };
export const Z_POSITION: Placement = { mino: Mino.Z, orientation: "spawn", column: 6, row: 1 };
export const S_POSITION: Placement = { mino: Mino.S, orientation: "right", column: 8, row: 1 };
export const T_POSITION: Placement = { mino: Mino.T, orientation: "left", column: 3, row: 0 };

const POSITIONS: ReadonlyArray<Position> = [
	{ placement: J_POSITION, after: [], description: "Lay the J upside down in the left corner." },
	{ placement: I_POSITION, after: [Mino.J], description: "Lay the I flat on the J." },
	{ placement: O_POSITION, after: [], description: "Put the O on the floor right of the slot." },
	{ placement: L_POSITION, after: [Mino.O], description: "Stand the L on the O, its foot over the slot." },
	{ placement: Z_POSITION, after: [Mino.O], description: "Hang the Z off the O's right side." },
	{ placement: S_POSITION, after: [Mino.Z], description: "Stand the S upright on the Z's end." },
	{
		placement: T_POSITION,
		after: [Mino.J, Mino.I, Mino.O, Mino.L, Mino.Z, Mino.S],
		description: "Spin the T upright into the slot for a T-spin double.",
		keys: [
			{ tap: "moveLeft" },
			{ tap: "moveLeft" },
			{ hold: "softDrop", frames: 20 },
			{ tap: "moveRight" },
			{ tap: "rotateCCW" },
			{ tap: "hardDrop" },
		],
	},
];

export const NUMBER_ONE_BUILD: Build = { positions: POSITIONS, optional: [] };
