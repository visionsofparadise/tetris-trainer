import { useCallback } from "react";
import { SlideDeck } from "../SlideDeck";
import { OpenerSlide } from "./OpenerSlide";
import type { Opener, Slide } from "./models/Opener";
import type { PauseControl } from "../../../../hooks/usePause";
import type { LessonScreenProps } from "../../../../models/Lesson";

interface OpenerLearnProps extends LessonScreenProps {
	readonly opener: Opener;
}

export function OpenerLearn({ opener, ...screen }: OpenerLearnProps) {
	const { context } = screen;

	const renderSlide = useCallback(
		(slide: Slide, pause: PauseControl) => (
			<OpenerSlide opener={opener} slide={slide} pause={pause} context={context} />
		),
		[opener, context],
	);

	return <SlideDeck slides={opener.slides} renderSlide={renderSlide} {...screen} />;
}
