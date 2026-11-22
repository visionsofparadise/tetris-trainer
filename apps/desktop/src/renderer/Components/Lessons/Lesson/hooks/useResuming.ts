import { useCallback } from "react";
import type { PauseControl } from "../../../../hooks/usePause";

export const useResuming = <A extends ReadonlyArray<unknown>>(
	pause: PauseControl,
	action: (...args: A) => void,
): ((...args: A) => void) => {
	const { resume } = pause;

	return useCallback(
		(...args: A) => {
			resume();
			action(...args);
		},
		[resume, action],
	);
};
