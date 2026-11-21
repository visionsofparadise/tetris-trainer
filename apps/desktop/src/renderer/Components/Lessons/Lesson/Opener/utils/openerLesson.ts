import { createElement } from "react";
import { OpenerLearn } from "../OpenerLearn";
import { OpenerPractice } from "../OpenerPractice";
import { OpenerWatch } from "../OpenerWatch";
import type { Lesson } from "../../../../../models/Lesson";
import type { Opener } from "../models/Opener";

export const openerLesson = (opener: Opener, id: string, detail: string): Lesson => ({
	id,
	title: opener.name,
	detail,
	sections: [
		{ id: "learn", title: "Learn", render: (screen) => createElement(OpenerLearn, { ...screen, opener }) },
		{ id: "watch", title: "Watch", render: (screen) => createElement(OpenerWatch, { ...screen, opener }) },
		{ id: "practice", title: "Practice", render: (screen) => createElement(OpenerPractice, { ...screen, opener }) },
	],
});
