import { useCallback } from "react";
import { Slide } from "../Slide";
import { SlideDeck } from "../SlideDeck";
import { LearnDemo } from "./LearnDemo";
import type { Opener } from "./models/Opener";
import type { PauseControl } from "../../../../hooks/usePause";
import type { LessonScreenProps } from "../../../../models/Lesson";
import type { BoardSlide } from "../models/BoardSlide";

interface OpenerLearnProps extends LessonScreenProps {
	readonly opener: Opener;
}

export function OpenerLearn({ opener, ...screen }: OpenerLearnProps) {
	const { context } = screen;

	const renderSlide = useCallback(
		(slide: BoardSlide, pause: PauseControl) =>
			slide.isLive ? (
				<LearnDemo opener={opener} slide={slide} pause={pause} context={context} />
			) : (
				<Slide slide={slide} context={context} />
			),
		[opener, context],
	);

	return <SlideDeck slides={opener.slides} renderSlide={renderSlide} {...screen} />;
}
