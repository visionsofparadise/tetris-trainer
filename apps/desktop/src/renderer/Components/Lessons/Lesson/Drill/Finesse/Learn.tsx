import { useCallback } from "react";
import { SlideDeck } from "../../SlideDeck";
import { FinesseSlide } from "./FinesseSlide";
import { FINESSE_SLIDES } from "./utils/slides";
import type { PauseControl } from "../../../../../hooks/usePause";
import type { LessonScreenProps } from "../../../../../models/Lesson";

type FinesseDeckSlide = (typeof FINESSE_SLIDES)[number];

export function Learn(screen: LessonScreenProps) {
	const { context } = screen;

	const renderSlide = useCallback(
		(slide: FinesseDeckSlide, pause: PauseControl) => <FinesseSlide slide={slide} pause={pause} context={context} />,
		[context],
	);

	return <SlideDeck slides={FINESSE_SLIDES} renderSlide={renderSlide} {...screen} />;
}
