import { Game, samePlacement, type Placement } from "@tetris-trainer/game";
import { DEMO_HANDLING } from "../../../../utils/demoHandling";
import { glyphText } from "../../../Board/Pieces/utils/glyphText";
import { loadSlide } from "../../Slides/utils/loadSlide";
import type { BoardSlide } from "../../Slides/models/BoardSlide";

const isShown = ({ board, marks }: BoardSlide, aim: Placement): boolean =>
	[...board, ...marks].some((item) => "mino" in item && samePlacement(item, aim));

const aimProblems = (slide: BoardSlide): Array<string> =>
	slide.notes.flatMap(({ text, aims }) =>
		aims
			.filter((aim): aim is Placement => typeof aim !== "string" && "mino" in aim && !isShown(slide, aim))
			.map(
				(aim) =>
					`Slide "${glyphText(slide.title)}" aims "${glyphText(text)}" at the ${aim.mino.toUpperCase()}, which is neither on the board nor marked`,
			),
	);

export const slideProblems = (slides: ReadonlyArray<BoardSlide>): Array<string> =>
	slides.flatMap((slide) => {
		try {
			loadSlide(new Game(DEMO_HANDLING), slide);

			return aimProblems(slide);
		} catch (error) {
			return [`Slide "${glyphText(slide.title)}" fails to load: ${String(error)}`];
		}
	});
