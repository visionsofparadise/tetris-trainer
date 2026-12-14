import { useLayoutEffect, useMemo, type FC, type ReactNode } from "react";
import { useBoardView } from "../hooks/useBoardView";
import { loadSlide } from "./utils/loadSlide";
import { slideMarks, slideNotes } from "./utils/slideNotes";
import type { AppContext } from "../../../models/AppContext";
import type { BoardOverlay } from "../../../models/Board";
import type { GameEvent, Piece, Placement } from "@tetris-trainer/game";

interface SlideProps {
	readonly title: ReactNode;
	readonly board: ReadonlyArray<GameEvent>;
	readonly marks: ReadonlyArray<Placement>;
	readonly queue?: ReadonlyArray<Piece>;
	readonly overlays?: ReadonlyArray<BoardOverlay>;
	readonly children?: ReactNode;
	readonly context: AppContext;
}

export const Slide: FC<SlideProps> = ({ board: events, marks, queue, overlays, children, context }) => {
	const { board } = context;
	const view = useMemo(
		() => ({
			marks: slideMarks(marks),
			notes: slideNotes(children),
			overlays,
			display: queue ? ("play" as const) : ("board" as const),
		}),
		[],
	);

	useLayoutEffect(() => {
		board.reset();
		loadSlide(board.game, { board: events, queue });
	}, []);

	useBoardView({ ...view, isPausable: false }, context);

	return null;
};
