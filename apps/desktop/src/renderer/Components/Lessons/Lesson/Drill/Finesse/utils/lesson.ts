import { createElement } from "react";
import { drillLesson } from "../../utils/drillLesson";
import { FinesseSlide } from "../FinesseSlide";
import { FINESSE_DRILL } from "./finesseDrill";
import { FINESSE_SLIDES } from "./slides";

export const FINESSE = drillLesson({
	id: "finesse",
	title: "Finesse",
	detail: "The fewest key presses for every spot on an empty board.",
	learn: {
		slides: FINESSE_SLIDES,
		renderSlide: (slide, pause, context) => createElement(FinesseSlide, { slide, pause, context }),
	},
	drill: FINESSE_DRILL,
	showNext: false,
});
