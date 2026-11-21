import { useMemo } from "react";
import { BoardNotes } from "../../Board/BoardNotes";
import { PlayArea } from "../../Board/PlayArea";
import { loadSlide } from "./utils/loadSlide";
import { slideMarks, slideNotes } from "./utils/slideNotes";
import type { BoardSlide } from "./models/BoardSlide";
import type { AppContext } from "../../../models/AppContext";

interface SlideProps {
	readonly slide: BoardSlide;
	readonly context: AppContext;
}

export function Slide({ slide, context }: SlideProps) {
	const game = useMemo(() => loadSlide(slide), [slide]);
	const notes = useMemo(() => slideNotes(slide), [slide]);
	const marks = useMemo(() => slideMarks(slide), [slide]);

	return (
		<PlayArea
			game={game}
			context={context}
			marks={marks}
			overlays={slide.overlays}
			display={slide.queue ? "play" : "board"}
		>
			<BoardNotes key={slide.title} notes={notes} />
		</PlayArea>
	);
}
