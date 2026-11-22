import { Mino } from "@tetris-trainer/game";
import { I_POSITION, J_POSITION, L_POSITION, O_POSITION, S_POSITION, T_POSITION, Z_POSITION } from "./build";
import type { BoardSlide } from "../../../Slide";

const SETUP = [O_POSITION, L_POSITION, I_POSITION, S_POSITION, J_POSITION, Z_POSITION];

export const RELIABLE_TSD_SLIDES: ReadonlyArray<BoardSlide> = [
	{
		title: "Reliable TSD",
		notes: [
			{
				text: "Reliable TSD is a first-bag opener by Yuu. The O, L, I, S, J and Z build this shape, then the T spins into the slot for a T-spin double.",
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
				text: "The slot is three wide and two deep. Spin the T in: turn it clockwise, move it right of the slot, soft drop, then turn it clockwise again.",
				aims: [T_POSITION],
			},
			{ text: "The Z hangs over the slot, so the T can't drop straight in.", aims: [Z_POSITION] },
		],
		board: SETUP,
		marks: [T_POSITION],
	},
	{
		title: "Dependencies",
		notes: [
			{ text: "The Z rests on the J, so the J must come before the Z.", aims: [J_POSITION, Z_POSITION] },
			{ text: "The S rests on the I or the L, so one of them must come before the S.", aims: [S_POSITION] },
			{ text: "The T needs all six other pieces in first.", aims: [T_POSITION] },
		],
		board: SETUP,
		marks: [T_POSITION],
	},
	{
		title: "Late I",
		notes: [
			{
				text: "The L covers the I's spot. Before the J, slide the I in along the floor from the right wall.",
				aims: [I_POSITION],
			},
			{
				text: "Once the J is in, drop the I upright into the slot and spin it counterclockwise under the L.",
				aims: [J_POSITION],
			},
		],
		board: [O_POSITION, L_POSITION, S_POSITION, J_POSITION, Z_POSITION],
		marks: [I_POSITION],
	},
	{
		title: "Late L",
		notes: [
			{
				text: "The S covers the L's spot. Before the O, slide the L in along the floor from the left wall.",
				aims: [L_POSITION],
			},
			{
				text: "Once the O is in, stand the L on the I and spin it clockwise under the S.",
				aims: [O_POSITION],
			},
		],
		board: [O_POSITION, I_POSITION, S_POSITION, J_POSITION, Z_POSITION],
		marks: [L_POSITION],
	},
	{
		title: "Hold",
		notes: [
			{
				text: "A piece that comes before the pieces it needs waits in hold. A swap brings it back once its support is in.",
				aims: ["hold"],
			},
			{ text: "An early Z waits in hold until the J is in.", aims: [Z_POSITION] },
			{ text: "An early S waits in hold until the I or the L is in.", aims: [S_POSITION] },
			{ text: "An early T waits in hold until the other six are in.", aims: [T_POSITION] },
		],
		board: [O_POSITION, L_POSITION, I_POSITION, S_POSITION, { hold: Mino.Z }],
		marks: [J_POSITION, Z_POSITION, T_POSITION],
	},
	{
		title: "Is it possible?",
		notes: [
			{
				text: "Look for pieces that come before what they need: a Z before the J, an S before both the I and the L, or a T before any other piece. Here the T and the Z both come early. Hold can't keep both, so Reliable TSD can't be built.",
				aims: [],
			},
		],
		board: [],
		marks: [],
		queue: [Mino.T, Mino.Z, Mino.O, Mino.J, Mino.L, Mino.I, Mino.S],
	},
];
