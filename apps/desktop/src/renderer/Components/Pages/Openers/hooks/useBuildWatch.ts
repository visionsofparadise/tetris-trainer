import { identify } from "opshot";
import { useMutableState } from "opshot/react";
import { useCallback, useEffect } from "react";
import { DEMO_HANDLING } from "../../../../utils/demoHandling";
import {
	dealWatch,
	initialWatch,
	setWatchFilter,
	setWatchSpeed,
	stopWatch,
	type WatchSession,
} from "../utils/watchSession";
import type { AppContext } from "../../../../models/AppContext";
import type { Build } from "../models/Build";
import type { OrderFilter } from "../utils/orders";

export interface BuildWatch {
	readonly session: WatchSession;
	readonly onDeal: () => void;
	readonly onFilter: (filter: OrderFilter) => void;
	readonly onSpeed: (speed: number) => void;
}

export const useBuildWatch = (build: Build, context: AppContext, pool?: OrderFilter): BuildWatch => {
	const { board } = context;
	const boardId = identify(board);

	const session = useMutableState<WatchSession>(() => {
		const initial = initialWatch(build, board.game);

		return pool ? { ...initial, filter: pool } : initial;
	});
	const sessionId = identify(session);

	useEffect(() => {
		board.reset();
		board.game.setHandling(DEMO_HANDLING);
		dealWatch(session, build);

		return () => stopWatch(session);
	}, [boardId, sessionId, build]);

	const onDeal = useCallback(() => dealWatch(session, build), [sessionId, build]);

	const onFilter = useCallback((filter: OrderFilter) => setWatchFilter(session, build, filter), [sessionId, build]);

	const onSpeed = useCallback((speed: number) => setWatchSpeed(session, speed), [sessionId]);

	return { session, onDeal, onFilter, onSpeed };
};
