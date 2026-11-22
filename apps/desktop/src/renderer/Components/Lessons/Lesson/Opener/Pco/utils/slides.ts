import { Mino, type Block } from "@tetris-trainer/game";
import { I_UPRIGHT, J_POSITION, L_POSITION, O_POSITION, S_POSITION, T_POSITION, Z_POSITION } from "./build";
import type { BoardSlide } from "../../../Slide";

const RECTANGLE = [J_POSITION, O_POSITION, L_POSITION];
const TRAPEZOID = [Z_POSITION, T_POSITION, S_POSITION];
const SHAPE = [...RECTANGLE, ...TRAPEZOID];

const GAP: ReadonlyArray<Block> = [
	...[3, 4, 5, 6].map((column): Block => [column, 0]),
	...[3, 4, 5].map((column): Block => [column, 1]),
	...[3, 4, 5, 6].map((column): Block => [column, 2]),
	...[3, 4, 5, 6, 7].map((column): Block => [column, 3]),
];

export const PCO_SLIDES: ReadonlyArray<BoardSlide> = [
	{
		title: "PCO",
		notes: [
			{
				text: "PCO, the Perfect Clear Opener, is a first-bag shape. The L, J and O build a rectangle.",
				aims: RECTANGLE,
			},
			{ text: "The T, S and Z build a trapezoid.", aims: TRAPEZOID },
			{ text: "The I waits in hold from the moment it comes.", aims: ["hold"] },
		],
		board: [],
		marks: [],
		isLive: true,
	},
	{
		title: "Dependencies",
		notes: [
			{ text: "The O rests on the J, and the L rests on both.", aims: RECTANGLE },
			{ text: "The S rests on the T, so the T goes in first.", aims: [T_POSITION, S_POSITION] },
			{ text: "A Z that comes after the T slides in under the T's nub.", aims: [Z_POSITION] },
		],
		board: [...SHAPE, { hold: Mino.I }],
		marks: [],
	},
	{
		title: "Hold",
		notes: [
			{
				text: "A piece that comes before the pieces it needs waits in hold. Here the O came before the J.",
				aims: ["hold"],
			},
			{ text: "Hold keeps one piece, so the I stands upright here instead.", aims: [I_UPRIGHT] },
		],
		board: [...TRAPEZOID, { hold: Mino.O }],
		marks: [I_UPRIGHT],
	},
	{
		title: "Is it possible?",
		notes: [
			{
				text: "Look for pieces that come before what they need. Here the S and the O both come early. Hold can't keep both, so this shape can't be built.",
				aims: [],
			},
			{ text: "Other stackings of the same gap cover such orders. They're beyond this lesson.", aims: [] },
		],
		board: [],
		marks: [],
		queue: [Mino.S, Mino.O, Mino.Z, Mino.I, Mino.T, Mino.L, Mino.J],
	},
	{
		title: "Next: the perfect clear",
		notes: [
			{ text: "The next bag fills this gap for a perfect clear in four lines, a later lesson.", aims: [GAP] },
			{
				text: "With the I in hold, 84.64% of next bags make the perfect clear. With the I upright, 61.19% do. That's why the I waits in hold.",
				aims: ["hold"],
			},
		],
		board: [...SHAPE, { hold: Mino.I }],
		marks: [],
	},
];
