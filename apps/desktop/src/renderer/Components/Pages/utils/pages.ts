import { NineZero } from "../ColumnWells/NineZero";
import { SixThree } from "../ColumnWells/SixThree";
import { Finesse } from "../Finesse";
import { FreePlay } from "../FreePlay";
import { NumberOne } from "../Openers/NumberOne";
import { Pco } from "../Openers/Pco";
import { Pelican } from "../Openers/Pelican";
import { ReliableTsd } from "../Openers/ReliableTsd";
import { Tki } from "../Openers/Tki";
import { TkiMirrored } from "../Openers/TkiMirrored";
import { Spins } from "../Target/Spins";
import { TSpins } from "../Target/TSpins";
import type { AppContext } from "../../../models/AppContext";
import type { View } from "../../../models/View";
import type { ComponentType } from "react";

export const PAGES: Record<View, ComponentType<{ readonly context: AppContext }>> = {
	"free-play": FreePlay,
	settings: FreePlay,
	"finesse/learn": Finesse,
	"finesse/watch": Finesse,
	"finesse/practice": Finesse,
	"nine-zero/learn": NineZero,
	"nine-zero/watch": NineZero,
	"nine-zero/practice": NineZero,
	"six-three/learn": SixThree,
	"six-three/watch": SixThree,
	"six-three/practice": SixThree,
	"t-spins/learn": TSpins,
	"t-spins/watch": TSpins,
	"t-spins/practice": TSpins,
	"spins/learn": Spins,
	"spins/watch": Spins,
	"spins/practice": Spins,
	"tki-3/learn": Tki,
	"tki-3/watch": Tki,
	"tki-3/practice": Tki,
	"tki-3-mirrored/learn": TkiMirrored,
	"tki-3-mirrored/watch": TkiMirrored,
	"tki-3-mirrored/practice": TkiMirrored,
	"pelican/learn": Pelican,
	"pelican/watch": Pelican,
	"pelican/practice": Pelican,
	"reliable-tsd/learn": ReliableTsd,
	"reliable-tsd/watch": ReliableTsd,
	"reliable-tsd/practice": ReliableTsd,
	"number-one/learn": NumberOne,
	"number-one/watch": NumberOne,
	"number-one/practice": NumberOne,
	"pco/learn": Pco,
	"pco/watch": Pco,
	"pco/practice": Pco,
};

export const VIEWS = Object.keys(PAGES) as ReadonlyArray<View>;
