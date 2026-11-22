import { createMutableState } from "opshot";
import { useCallback, useState } from "react";
import {
	dealPractice,
	declareImpossible,
	initialPractice,
	restartOrder,
	retryMistake,
	setPracticeFilter,
	type PracticeSession,
} from "../utils/practiceSession";
import type { AppContext } from "../../../../../models/AppContext";
import type { Build } from "../models/Build";
import type { OrderFilter } from "../utils/orders";

export interface BuildPractice {
	readonly session: PracticeSession;
	readonly onDeal: () => void;
	readonly onFilter: (filter: OrderFilter) => void;
	readonly onRetry: () => void;
	readonly onRestart: () => void;
	readonly onImpossible: () => void;
}

export const useBuildPractice = (build: Build, context: AppContext): BuildPractice => {
	const { settings } = context;

	const [session] = useState(() => {
		const created = createMutableState<PracticeSession>(initialPractice(build, settings.config.handling));

		dealPractice(created, build, settings.config.handling);

		return created;
	});

	const onDeal = useCallback(() => dealPractice(session, build, settings.config.handling), [session, build, settings]);

	const onFilter = useCallback(
		(filter: OrderFilter) => setPracticeFilter(session, build, settings.config.handling, filter),
		[session, build, settings],
	);

	const onRetry = useCallback(() => {
		if (session.status === "mistake") retryMistake(session);
		else restartOrder(session);
	}, [session]);

	const onRestart = useCallback(() => restartOrder(session), [session]);

	const onImpossible = useCallback(
		() => declareImpossible(session, build, settings.config.handling),
		[session, build, settings],
	);

	return { session, onDeal, onFilter, onRetry, onRestart, onImpossible };
};
