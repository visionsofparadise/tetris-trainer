import { Mino } from "@tetris-trainer/game";
import {
	I_POSITION,
	J_ACROSS,
	J_ON_O,
	J_ON_Z,
	L_POSITION,
	O_POSITION,
	S_POSITION,
	T_POSITION,
	Z_POSITION,
} from "./build";
import type { BoardSlide } from "../../../Slide";

export const TKI_SLIDES: ReadonlyArray<BoardSlide> = [
	{
		title: "TKI-3",
		notes: [
			{
				text: "TKI-3 is a first-bag opener. The L, I, Z, S and O build this shape, then the T spins into the slot for a T-spin double.",
				aims: [T_POSITION],
			},
		],
		board: [],
		marks: [],
		isLive: true,
	},
	{
		title: "The slot",
		notes: [
			{
				text: "The slot is three wide and two deep. Spin the T in: turn it clockwise, move it left of the slot, soft drop, then turn it clockwise again.",
				aims: [T_POSITION],
			},
			{ text: "The Z hangs over the slot, so the T can't drop straight in.", aims: [Z_POSITION] },
		],
		board: [L_POSITION, I_POSITION, Z_POSITION, S_POSITION, O_POSITION],
		marks: [T_POSITION],
	},
	{
		title: "Dependencies",
		notes: [
			{ text: "The Z rests on the I, so the I must come before the Z.", aims: [I_POSITION, Z_POSITION] },
			{
				text: "The T needs the L, I, Z, S and O in first, but not the J.",
				aims: [T_POSITION],
			},
		],
		board: [L_POSITION, I_POSITION, Z_POSITION, S_POSITION, O_POSITION],
		marks: [T_POSITION],
	},
	{
		title: "J",
		notes: [
			{
				text: "The setup doesn't need the J. Placing it in one of these spots sets up continuations.",
				aims: [J_ON_O, J_ACROSS, J_ON_Z],
			},
			{ text: "Or keep it in hold through the T-spin and place it anywhere after.", aims: ["hold"] },
			{ text: "If the J comes last, the setup is already done.", aims: [] },
		],
		board: [L_POSITION, I_POSITION, Z_POSITION, S_POSITION, O_POSITION],
		marks: [J_ON_O, J_ACROSS, J_ON_Z],
	},
	{
		title: "Hold",
		notes: [
			{
				text: "A piece that comes before the pieces it needs waits in hold. A swap brings it back once its support is in.",
				aims: ["hold"],
			},
			{ text: "An early Z can wait in hold until the I is in.", aims: [Z_POSITION] },
			{ text: "An early T can wait in hold until the L, I, Z, S and O are in.", aims: [T_POSITION] },
		],
		board: [L_POSITION, I_POSITION, S_POSITION, O_POSITION, { hold: Mino.Z }],
		marks: [Z_POSITION, T_POSITION],
	},
	{
		title: "Is it possible?",
		notes: [
			{
				text: "Look for pieces that come before what they need: a Z before the I, or a T before any of the L, I, Z, S and O. Here the T and the Z both come early. Hold can't keep both, so TKI-3 can't be built.",
				aims: [],
			},
		],
		board: [],
		marks: [],
		queue: [Mino.T, Mino.Z, Mino.L, Mino.O, Mino.I, Mino.S, Mino.J],
	},
];
