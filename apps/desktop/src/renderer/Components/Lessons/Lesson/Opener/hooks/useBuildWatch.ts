import { createMutableState } from "opshot";
import { useCallback, useState } from "react";
import { dealWatch, initialWatch, setWatchFilter, setWatchSpeed, type WatchSession } from "../utils/watchSession";
import type { Build } from "../models/Build";
import type { OrderFilter } from "../utils/orders";

export interface BuildWatch {
	readonly session: WatchSession;
	readonly onDeal: () => void;
	readonly onFilter: (filter: OrderFilter) => void;
	readonly onSpeed: (speed: number) => void;
}

export const useBuildWatch = (build: Build, pool?: OrderFilter): BuildWatch => {
	const [session] = useState(() => {
		const created = createMutableState<WatchSession>(initialWatch(build));

		if (pool) created.filter = pool;

		dealWatch(created, build);

		return created;
	});

	const onDeal = useCallback(() => dealWatch(session, build), [session, build]);

	const onFilter = useCallback((filter: OrderFilter) => setWatchFilter(session, build, filter), [session, build]);

	const onSpeed = useCallback((speed: number) => setWatchSpeed(session, speed), [session]);

	return { session, onDeal, onFilter, onSpeed };
};
