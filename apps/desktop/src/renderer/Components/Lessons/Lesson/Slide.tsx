import { useMemo } from "react";
import { Board, type BoardOverlay } from "../../Play/Board";
import { BoardNotes, type NoteAnchor } from "./BoardNotes";
import { loadSlide } from "./utils/loadSlide";
import { slideMarks, slideNotes } from "./utils/slideNotes";
import type { AppContext } from "../../../models/AppContext";
import type { Block, BoardItem, Piece, Placement } from "@tetris-trainer/game";

type NoteAim = Placement | NoteAnchor | ReadonlyArray<Block>;

interface SlideNote {
	readonly text: string;
	readonly aims: ReadonlyArray<NoteAim>;
}

export interface BoardSlide {
	readonly title: string;
	readonly notes: ReadonlyArray<SlideNote>;
	readonly board: ReadonlyArray<BoardItem>;
	readonly marks: ReadonlyArray<Placement>;
	readonly queue?: ReadonlyArray<Piece>;
	readonly overlays?: ReadonlyArray<BoardOverlay>;
	readonly isLive?: boolean;
}

interface SlideProps {
	readonly slide: BoardSlide;
	readonly context: AppContext;
}

export function Slide({ slide, context }: SlideProps) {
	const game = useMemo(() => loadSlide(slide), [slide]);
	const notes = useMemo(() => slideNotes(slide), [slide]);
	const marks = useMemo(() => slideMarks(slide), [slide]);

	return (
		<Board
			game={game}
			context={context}
			marks={marks}
			overlays={slide.overlays}
			display={slide.queue ? "play" : "board"}
		>
			<BoardNotes key={slide.title} notes={notes} />
		</Board>
	);
}
