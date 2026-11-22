import { useCallback } from "react";
import { Slide } from "../Slide";
import { SlideDeck } from "../SlideDeck";
import { FirstBagDemo } from "./FirstBagDemo";
import type { Build } from "./models/Build";
import type { PauseControl } from "../../../../hooks/usePause";
import type { LessonScreenProps } from "../../../../models/Lesson";
import type { BoardSlide } from "../Slide";

interface FirstBagLearnProps extends LessonScreenProps {
	readonly build: Build;
	readonly slides: ReadonlyArray<BoardSlide>;
}

export function FirstBagLearn({ build, slides, ...screen }: FirstBagLearnProps) {
	const { context } = screen;

	const renderSlide = useCallback(
		(slide: BoardSlide, pause: PauseControl) =>
			slide.isLive ? (
				<FirstBagDemo build={build} slide={slide} pause={pause} context={context} />
			) : (
				<Slide slide={slide} context={context} />
			),
		[build, context],
	);

	return <SlideDeck slides={slides} renderSlide={renderSlide} {...screen} />;
}
