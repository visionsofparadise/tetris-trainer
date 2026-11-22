import { createMutableState } from "opshot";
import { useCallback, useEffect, useMemo, useState } from "react";
import {
	createDrillWatch,
	dealDrillWatch,
	setDrillWatchSpeed,
	stopDrillWatch,
	type DrillWatchSession,
} from "../utils/drillWatch";
import type { WatchDeal } from "../models/WatchDeal";

export interface WatchHandle<R> {
	readonly session: DrillWatchSession<R>;
	readonly onDeal: () => void;
	readonly onSpeed: (speed: number) => void;
}

export const useDrillWatch = <R>(deal: (count: number) => WatchDeal<R>): WatchHandle<R> => {
	const [session] = useState(() => createMutableState<DrillWatchSession<R>>(createDrillWatch()));

	const onDeal = useCallback(() => dealDrillWatch(session, deal(session.count)), [session, deal]);

	useEffect(() => {
		onDeal();

		return () => stopDrillWatch(session);
	}, [session, onDeal]);

	const onSpeed = useCallback((speed: number) => setDrillWatchSpeed(session, speed), [session]);

	return useMemo(() => ({ session, onDeal, onSpeed }), [session, onDeal, onSpeed]);
};
