import { identify } from "opshot";
import { useMutableState } from "opshot/react";
import { useCallback, useEffect, useMemo } from "react";
import { DEMO_HANDLING } from "../../../../utils/demoHandling";
import {
	createDrillWatch,
	dealDrillWatch,
	setDrillWatchSpeed,
	stopDrillWatch,
	type DrillWatchSession,
} from "../utils/drillWatch";
import type { AppContext } from "../../../../models/AppContext";
import type { WatchDeal } from "../models/WatchDeal";

export interface WatchHandle<R> {
	readonly session: DrillWatchSession<R>;
	readonly onDeal: () => void;
	readonly onSpeed: (speed: number) => void;
}

export const useDrillWatch = <R>(deal: (count: number) => WatchDeal<R>, context: AppContext): WatchHandle<R> => {
	const { board } = context;
	const boardId = identify(board);
	const session = useMutableState<DrillWatchSession<R>>(() => createDrillWatch(board.game));
	const sessionId = identify(session);

	const onDeal = useCallback(() => dealDrillWatch(session, deal(session.count)), [sessionId, deal]);

	useEffect(() => {
		board.reset();
		board.game.setHandling(DEMO_HANDLING);
		onDeal();

		return () => stopDrillWatch(session);
	}, [boardId, sessionId, onDeal]);

	const onSpeed = useCallback((speed: number) => setDrillWatchSpeed(session, speed), [sessionId]);

	return useMemo(() => ({ session, onDeal, onSpeed }), [session, onDeal, onSpeed]);
};
