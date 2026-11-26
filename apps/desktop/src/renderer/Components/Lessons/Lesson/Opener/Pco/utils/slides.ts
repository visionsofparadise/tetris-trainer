import { Mino, type Block, type Placement } from "@tetris-trainer/game";
import { I_UPRIGHT, J_POSITION, L_POSITION, O_POSITION, S_POSITION, T_POSITION, Z_POSITION } from "./build";
import type { BoardSlide } from "../../../Slide";

const RECTANGLE = [J_POSITION, O_POSITION, L_POSITION];
const TRAPEZOID = [Z_POSITION, T_POSITION, S_POSITION];
const SHAPE = [...RECTANGLE, ...TRAPEZOID];

const I_FIRST_ROW: Placement = { mino: Mino.I, orientation: "spawn", column: 3, row: 0 };

const I_THIRD_ROW: Placement = { mino: Mino.I, orientation: "spawn", column: 3, row: 2 };

const UPRIGHT_FILL: ReadonlyArray<Placement> = [
	{ mino: Mino.J, orientation: "spawn", column: 4, row: 0 },
	{ mino: Mino.S, orientation: "right", column: 4, row: 1 },
	{ mino: Mino.T, orientation: "reverse", column: 5, row: 2 },
];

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
				text: "PCO, the Perfect Clear Opener, builds a shape from the first bag and fills it from the next. The L, J and O build a rectangle.",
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
		title: "The gap",
		notes: [
			{
				text: "The next bag and the held I fill this gap for a perfect clear: four rows in ten pieces.",
				aims: [GAP],
			},
			{
				text: "With the I in hold, 84.64% of next bags make the perfect clear. With the I upright, 61.19% do. That's why the I waits in hold.",
				aims: ["hold"],
			},
		],
		board: [...SHAPE, { hold: Mino.I }],
		marks: [],
	},
	{
		title: "Upright I",
		notes: [
			{
				text: "The next pieces decide where the I goes. Here it stands upright at the gap's left edge.",
				aims: [I_UPRIGHT],
			},
			{ text: "The J, S and T fill the rest, and the L stays in hold.", aims: UPRIGHT_FILL },
		],
		board: [...SHAPE, { hold: Mino.I }],
		marks: [I_UPRIGHT, ...UPRIGHT_FILL],
		queue: [Mino.J, Mino.L, Mino.S, Mino.T, Mino.O, Mino.Z, Mino.I],
	},
	{
		title: "First-row I",
		notes: [
			{
				text: "Here the I lies on the first row and clears it, leaving three rows for the O, T and J.",
				aims: [I_FIRST_ROW],
			},
		],
		board: [...SHAPE, { hold: Mino.I }],
		marks: [I_FIRST_ROW],
		queue: [Mino.Z, Mino.O, Mino.T, Mino.J, Mino.S, Mino.L, Mino.I],
	},
	{
		title: "Third-row I",
		notes: [
			{
				text: "Here the I lies on the third row and clears it, leaving three rows for the L, O and T.",
				aims: [I_THIRD_ROW],
			},
		],
		board: [...SHAPE, { hold: Mino.I }],
		marks: [I_THIRD_ROW],
		queue: [Mino.Z, Mino.L, Mino.O, Mino.T, Mino.S, Mino.J, Mino.I],
	},
	{
		title: "The second T",
		notes: [
			{
				text: "The first bag's T leaves the gap needing a second T, so a T early in the next bag makes the fill easiest.",
				aims: [T_POSITION],
			},
			{ text: "Without one, a line cleared in the middle of the gap stands in for the T.", aims: [GAP] },
		],
		board: [...SHAPE, { hold: Mino.I }],
		marks: [],
	},
];
