import { useCallback } from "react";
import { Slide, type BoardSlide } from "./Slide";
import { SlideDeck } from "./SlideDeck";
import type { LessonScreenProps } from "../../../models/Lesson";

interface BoardSlidesProps extends LessonScreenProps {
	readonly slides: ReadonlyArray<BoardSlide>;
}

export function BoardSlides({ slides, ...screen }: BoardSlidesProps) {
	const { context } = screen;

	const renderSlide = useCallback((slide: BoardSlide) => <Slide slide={slide} context={context} />, [context]);

	return <SlideDeck slides={slides} renderSlide={renderSlide} {...screen} />;
}
