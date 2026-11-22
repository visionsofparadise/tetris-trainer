import { Mino } from "@tetris-trainer/game";
import {
	I_POSITION,
	J_POSITION,
	L_ACROSS,
	L_ON_O,
	L_ON_S,
	O_POSITION,
	S_POSITION,
	T_POSITION,
	Z_POSITION,
} from "./build";
import type { BoardSlide } from "../../../Slide";

const SHAPE = [J_POSITION, I_POSITION, S_POSITION, Z_POSITION, O_POSITION];

export const TKI_MIRRORED_SLIDES: ReadonlyArray<BoardSlide> = [
	{
		title: "TKI-3 mirrored",
		notes: [
			{
				text: "This is TKI-3 built the other way round, with the slot on the right. The J, I, S, Z and O build this shape, then the T spins into the slot for a T-spin double.",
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
				text: "The slot is three wide and two deep. Spin the T in: turn it counterclockwise, move it right of the slot, soft drop, then turn it counterclockwise again.",
				aims: [T_POSITION],
			},
			{ text: "The S hangs over the slot, so the T can't drop straight in.", aims: [S_POSITION] },
		],
		board: SHAPE,
		marks: [T_POSITION],
	},
	{
		title: "Dependencies",
		notes: [
			{ text: "The S rests on the I, so the I must come before the S.", aims: [I_POSITION, S_POSITION] },
			{ text: "The T needs the J, I, S, Z and O in first, but not the L.", aims: [T_POSITION] },
		],
		board: SHAPE,
		marks: [T_POSITION],
	},
	{
		title: "L",
		notes: [
			{
				text: "The setup doesn't need the L. Placing it in one of these spots sets up continuations.",
				aims: [L_ON_O, L_ACROSS, L_ON_S],
			},
			{ text: "Or keep it in hold through the T-spin and place it anywhere after.", aims: ["hold"] },
			{ text: "If the L comes last, the setup is already done.", aims: [] },
		],
		board: SHAPE,
		marks: [L_ON_O, L_ACROSS, L_ON_S],
	},
	{
		title: "Hold",
		notes: [
			{
				text: "A piece that comes before the pieces it needs waits in hold. A swap brings it back once its support is in.",
				aims: ["hold"],
			},
			{ text: "An early S can wait in hold until the I is in.", aims: [S_POSITION] },
			{ text: "An early T can wait in hold until the J, I, S, Z and O are in.", aims: [T_POSITION] },
		],
		board: [J_POSITION, I_POSITION, Z_POSITION, O_POSITION, { hold: Mino.S }],
		marks: [S_POSITION, T_POSITION],
	},
	{
		title: "Is it possible?",
		notes: [
			{
				text: "Look for pieces that come before what they need: an S before the I, or a T before any of the J, I, S, Z and O. Here the T and the S both come early. Hold can't keep both, so this TKI-3 can't be built.",
				aims: [],
			},
		],
		board: [],
		marks: [],
		queue: [Mino.T, Mino.S, Mino.J, Mino.O, Mino.I, Mino.Z, Mino.L],
	},
];
