import { useCallback } from "react";
import type { AppContext } from "../../../models/AppContext";

export const useResuming = <A extends ReadonlyArray<unknown>>(
	action: (...args: A) => void,
	context: AppContext,
): ((...args: A) => void) => {
	const { board } = context;

	return useCallback(
		(...args: A) => {
			board.resume();
			action(...args);
		},
		[board, action],
	);
};
