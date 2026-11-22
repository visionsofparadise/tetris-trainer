import { samePlacement, type Placement } from "@tetris-trainer/game";
import { loadSlide } from "../../utils/loadSlide";
import type { BoardSlide } from "../../Slide";

const isShown = ({ board, marks }: BoardSlide, aim: Placement): boolean =>
	[...board, ...marks].some((item) => "mino" in item && samePlacement(item, aim));

const aimProblems = (slide: BoardSlide): Array<string> =>
	slide.isLive
		? []
		: slide.notes.flatMap(({ text, aims }) =>
				aims
					.filter((aim): aim is Placement => typeof aim !== "string" && "mino" in aim && !isShown(slide, aim))
					.map(
						(aim) =>
							`Slide "${slide.title}" aims "${text}" at the ${aim.mino.toUpperCase()}, which is neither on the board nor marked`,
					),
			);

export const slideProblems = (slides: ReadonlyArray<BoardSlide>): Array<string> =>
	slides.flatMap((slide) => {
		try {
			loadSlide(slide);

			return aimProblems(slide);
		} catch (error) {
			return [`Slide "${slide.title}" fails to load: ${String(error)}`];
		}
	});
