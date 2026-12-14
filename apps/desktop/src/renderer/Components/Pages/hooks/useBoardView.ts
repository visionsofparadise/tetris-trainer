import { useLayoutEffect } from "react";
import type { AppContext } from "../../../models/AppContext";
import type { BoardView } from "../../../models/Board";

export const useBoardView = (view: Partial<BoardView>, context: AppContext): void => {
	const { board } = context;
	const { control, display, showNext, marks, overlays, notes, isPausable } = view;

	useLayoutEffect(
		() => board.show({ control, display, showNext, marks, overlays, notes, isPausable }),
		[board, control, display, showNext, marks, overlays, notes, isPausable],
	);
};
