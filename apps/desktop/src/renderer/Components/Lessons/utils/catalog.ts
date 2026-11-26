import { NineZero } from "../Lesson/Drill/ColumnWells/NineZero";
import { SixThree } from "../Lesson/Drill/ColumnWells/SixThree";
import { Finesse } from "../Lesson/Drill/Finesse";
import { Spins } from "../Lesson/Drill/Target/Spins";
import { TSpins } from "../Lesson/Drill/Target/TSpins";
import { NumberOne } from "../Lesson/Opener/NumberOne";
import { Pco } from "../Lesson/Opener/Pco";
import { Pelican } from "../Lesson/Opener/Pelican";
import { ReliableTsd } from "../Lesson/Opener/ReliableTsd";
import { Tki } from "../Lesson/Opener/Tki";
import { TkiMirrored } from "../Lesson/Opener/TkiMirrored";
import type { LessonGroup, LessonSection } from "../../../models/Lesson";

const SECTIONS: ReadonlyArray<LessonSection> = [
	{ id: "learn", title: "Learn" },
	{ id: "watch", title: "Watch" },
	{ id: "practice", title: "Practice" },
];

export const LESSON_GROUPS: ReadonlyArray<LessonGroup> = [
	{
		title: "Fundamentals",
		lessons: [
			{
				id: "finesse",
				title: "Finesse",
				detail: "The fewest key presses for every spot on an empty board.",
				sections: SECTIONS,
				Component: Finesse,
			},
		],
	},
	{
		title: "Quads",
		lessons: [
			{
				id: "nine-zero",
				title: "9-0 stacking",
				detail: "Stack flat beside one well in the right column and clear by quads.",
				sections: SECTIONS,
				Component: NineZero,
			},
			{
				id: "six-three",
				title: "6-3 stacking",
				detail: "Stack a six-wide and a three-wide side around the seventh column and clear by quads.",
				sections: SECTIONS,
				Component: SixThree,
			},
		],
	},
	{
		title: "Moves",
		lessons: [
			{
				id: "t-spins",
				title: "T-spins",
				detail: "Spin the T into its slot for a single, double, mini or triple.",
				sections: SECTIONS,
				Component: TSpins,
			},
			{
				id: "spins",
				title: "Spins and kicks",
				detail: "Kick S, Z, L and J into spots they cannot leave for mini spins.",
				sections: SECTIONS,
				Component: Spins,
			},
		],
	},
	{
		title: "Openers",
		lessons: [
			{
				id: "tki-3",
				title: "TKI-3",
				detail: "A first-bag opener that ends in a T-spin double.",
				sections: SECTIONS,
				Component: Tki,
			},
			{
				id: "tki-3-mirrored",
				title: "TKI-3 mirrored",
				detail: "TKI-3 built the other way round, with the slot on the right.",
				sections: SECTIONS,
				Component: TkiMirrored,
			},
			{
				id: "pelican",
				title: "Pelican",
				detail: "A first-bag platform opener that ends in a T-spin double.",
				sections: SECTIONS,
				Component: Pelican,
			},
			{
				id: "reliable-tsd",
				title: "Reliable TSD",
				detail: "A first-bag T-spin double with its slot on the right.",
				sections: SECTIONS,
				Component: ReliableTsd,
			},
			{
				id: "number-one",
				title: "Number One",
				detail: "A first-bag platform opener that ends in an upright T-spin double.",
				sections: SECTIONS,
				Component: NumberOne,
			},
			{
				id: "pco",
				title: "PCO",
				detail: "A first-bag shape and the next bag's fill for a perfect clear in four rows.",
				sections: SECTIONS,
				Component: Pco,
			},
		],
	},
];
