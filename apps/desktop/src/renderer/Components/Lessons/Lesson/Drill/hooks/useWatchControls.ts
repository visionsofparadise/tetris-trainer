import { usePause, type PauseControl } from "../../../../../hooks/usePause";
import { useAutoDeal } from "../../hooks/useAutoDeal";
import type { WatchHandle } from "./useDrillWatch";
import type { AppContext } from "../../../../../models/AppContext";

const NEXT_ROUND_DELAY_MS = 1000;

export interface WatchControls {
	readonly pause: PauseControl;
	readonly speed: number;
	readonly onSpeed: (speed: number) => void;
	readonly onDeal: () => void;
}

export const useWatchControls = <R>(watch: WatchHandle<R>, context: AppContext): WatchControls => {
	const { session, onDeal, onSpeed } = watch;
	const { count, isDone, speed } = session;
	const pause = usePause(context);

	useAutoDeal(isDone && !pause.isPaused, count, onDeal, NEXT_ROUND_DELAY_MS);

	return { pause, speed, onSpeed, onDeal };
};
