import { useMemo } from "react";
import { slideNotes } from "../../../../utils/slideNotes";
import { SlideBoard } from "../Opener/SlideBoard";
import type { AppContext } from "../../../../models/AppContext";
import type { Slide } from "../Opener/models/Opener";

interface BoardSlideProps {
	readonly slide: Slide;
	readonly context: AppContext;
}

export function BoardSlide({ slide, context }: BoardSlideProps) {
	const notes = useMemo(() => slideNotes(slide), [slide]);

	return <SlideBoard slide={slide} notes={notes} context={context} />;
}
