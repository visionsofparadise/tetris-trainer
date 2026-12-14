import { deckSlides } from "../../Slides/utils/deckSlides";
import { NineZeroLearn } from "../NineZero/Learn";
import { SixThreeLearn } from "../SixThree/Learn";
import type { AppContext } from "../../../../models/AppContext";
import { placementCells, type Placement } from "@tetris-trainer/game";
import { describe, expect, it } from "vitest";
import { fourCount } from "./overlays";
import { wellStage } from "./stages";
import type { BoardSlide } from "../../Slides/models/BoardSlide";
import { DEMO_HANDLING } from "../../../../utils/demoHandling";
import { generateMoves } from "../../../../logic/search/moves";
import { lockCells, simBoardOf, type SimBoard } from "../../../../logic/search/sim/simBoard";
import { cellsKey } from "../../../../utils/cells";

const NINE_ZERO_SLIDES = deckSlides(await NineZeroLearn({ context: {} as AppContext }));
const SIX_THREE_SLIDES = deckSlides(await SixThreeLearn({ context: {} as AppContext }));

const OPEN_RULES = {
	allow180: true,
	excluded: {},
	holeFreeOnly: false,
	ceiling: null,
	quadClearsOnly: false,
	deadRows: 0,
};

const slideNamed = (slides: ReadonlyArray<BoardSlide>, title: string): BoardSlide => {
	const slide = slides.find((candidate) => candidate.title === title);

	if (!slide) throw new Error(`No slide ${title}`);

	return slide;
};

const boardOf = ({ board }: BoardSlide): SimBoard =>
	board
		.filter((item): item is Placement => "mino" in item)
		.reduce((stack, placement) => lockCells(stack, placementCells(placement), "none").board, simBoardOf([]));

const markOf = ({ marks }: BoardSlide, orientation: Placement["orientation"]): Placement => {
	const mark = marks.find((candidate) => candidate.orientation === orientation && candidate.row < 20);

	if (!mark) throw new Error("No mark");

	return mark;
};

describe("9-0 and 6-3 slides", () => {
	it("shows a well I that clears four rows", () => {
		const right = slideNamed(NINE_ZERO_SLIDES, "The right well");

		expect(lockCells(boardOf(right), placementCells(markOf(right, "right")), "none").lines).toBe(4);
	});

	it("shows a T that spins into its slot and clears two rows", () => {
		const slide = slideNamed(SIX_THREE_SLIDES, "Why 6-3");
		const slot = markOf(slide, "reverse");
		const move = generateMoves(boardOf(slide), slot.mino, OPEN_RULES, { handling: DEMO_HANDLING, gravity: 0 }).find(
			({ cells }) => cellsKey(cells) === cellsKey(placementCells(slot)),
		);

		expect(move).toMatchObject({ spin: "normal", lines: 2 });
	});

	it.each([
		["nine-zero", NINE_ZERO_SLIDES, "3 / 4 rows ready"],
		["six-three", SIX_THREE_SLIDES, "Quad ready"],
	] as const)("counts the ready rows on the %s count slide", (stageId, slides, label) => {
		const overlay = fourCount(boardOf(slideNamed(slides, "Count to 4")), wellStage(stageId));

		expect(overlay).toMatchObject({ label });
	});
});
