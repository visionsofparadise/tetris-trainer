import { COLUMN_WELLS } from "../Lesson/Drill/ColumnWells/utils/lesson";
import { FINESSE } from "../Lesson/Drill/Finesse/utils/lesson";
import { DROP_CHOICE } from "../Lesson/Drill/Target/DropChoice/utils/lesson";
import { SPINS } from "../Lesson/Drill/Target/Spins/utils/lesson";
import { T_SPINS } from "../Lesson/Drill/Target/TSpins/utils/lesson";
import { NUMBER_ONE } from "../Lesson/Opener/NumberOne/utils/numberOne";
import { PCO } from "../Lesson/Opener/Pco/utils/pco";
import { PELICAN } from "../Lesson/Opener/Pelican/utils/pelican";
import { RELIABLE_TSD } from "../Lesson/Opener/ReliableTsd/utils/reliableTsd";
import { TKI } from "../Lesson/Opener/Tki/utils/tki";
import { TKI_MIRRORED } from "../Lesson/Opener/TkiMirrored/utils/tkiMirrored";
import { openerLesson } from "../Lesson/Opener/utils/openerLesson";
import type { LessonGroup } from "../../../models/Lesson";

export const LESSON_GROUPS: ReadonlyArray<LessonGroup> = [
	{ title: "Fundamentals", lessons: [FINESSE] },
	{ title: "Quads", lessons: [COLUMN_WELLS] },
	{ title: "Moves", lessons: [DROP_CHOICE, T_SPINS, SPINS] },
	{
		title: "Openers",
		lessons: [
			openerLesson(TKI, "tki-3", "A first-bag opener that ends in a T-spin double."),
			openerLesson(TKI_MIRRORED, "tki-3-mirrored", "TKI-3 built the other way round, with the slot on the right."),
			openerLesson(PELICAN, "pelican", "A first-bag platform opener that ends in a T-spin double."),
			openerLesson(RELIABLE_TSD, "reliable-tsd", "A first-bag T-spin double with its slot on the right."),
			openerLesson(NUMBER_ONE, "number-one", "A first-bag platform opener that ends in an upright T-spin double."),
			openerLesson(PCO, "pco", "A first-bag shape that leaves a gap for a perfect clear."),
		],
	},
];
