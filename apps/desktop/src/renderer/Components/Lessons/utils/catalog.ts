import { ColumnWells } from "../Lesson/Drill/ColumnWells";
import { Finesse } from "../Lesson/Drill/Finesse";
import { DropChoice } from "../Lesson/Drill/Target/DropChoice";
import { Spins } from "../Lesson/Drill/Target/Spins";
import { TSpins } from "../Lesson/Drill/Target/TSpins";
import { NumberOne } from "../Lesson/Opener/NumberOne";
import { NUMBER_ONE } from "../Lesson/Opener/NumberOne/utils/numberOne";
import { Pco } from "../Lesson/Opener/Pco";
import { PCO } from "../Lesson/Opener/Pco/utils/pco";
import { Pelican } from "../Lesson/Opener/Pelican";
import { PELICAN } from "../Lesson/Opener/Pelican/utils/pelican";
import { ReliableTsd } from "../Lesson/Opener/ReliableTsd";
import { RELIABLE_TSD } from "../Lesson/Opener/ReliableTsd/utils/reliableTsd";
import { Tki } from "../Lesson/Opener/Tki";
import { TKI } from "../Lesson/Opener/Tki/utils/tki";
import { TkiMirrored } from "../Lesson/Opener/TkiMirrored";
import { TKI_MIRRORED } from "../Lesson/Opener/TkiMirrored/utils/tkiMirrored";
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
				id: "column-wells",
				title: "Column wells",
				detail: "Stack 9-0 and 6-3 around one open column and clear by quads.",
				sections: SECTIONS,
				Component: ColumnWells,
			},
		],
	},
	{
		title: "Moves",
		lessons: [
			{
				id: "drop-choice",
				title: "Drop choice",
				detail: "Hard drop where nothing covers the spot, and slide under an overhang where something does.",
				sections: SECTIONS,
				Component: DropChoice,
			},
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
				title: TKI.name,
				detail: "A first-bag opener that ends in a T-spin double.",
				sections: SECTIONS,
				Component: Tki,
			},
			{
				id: "tki-3-mirrored",
				title: TKI_MIRRORED.name,
				detail: "TKI-3 built the other way round, with the slot on the right.",
				sections: SECTIONS,
				Component: TkiMirrored,
			},
			{
				id: "pelican",
				title: PELICAN.name,
				detail: "A first-bag platform opener that ends in a T-spin double.",
				sections: SECTIONS,
				Component: Pelican,
			},
			{
				id: "reliable-tsd",
				title: RELIABLE_TSD.name,
				detail: "A first-bag T-spin double with its slot on the right.",
				sections: SECTIONS,
				Component: ReliableTsd,
			},
			{
				id: "number-one",
				title: NUMBER_ONE.name,
				detail: "A first-bag platform opener that ends in an upright T-spin double.",
				sections: SECTIONS,
				Component: NumberOne,
			},
			{
				id: "pco",
				title: PCO.name,
				detail: "A first-bag shape that leaves a gap for a perfect clear.",
				sections: SECTIONS,
				Component: Pco,
			},
		],
	},
];
