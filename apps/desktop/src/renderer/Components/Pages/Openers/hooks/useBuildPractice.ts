import { identify } from "opshot";
import { useMutableState } from "opshot/react";
import { useCallback, useEffect } from "react";
import {
	dealPractice,
	declareImpossible,
	initialPractice,
	restartOrder,
	retryMistake,
	setPracticeFilter,
	stopPractice,
	type PracticeSession,
} from "../utils/practiceSession";
import type { AppContext } from "../../../../models/AppContext";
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
	const { board, settings } = context;
	const boardId = identify(board);
	const settingsId = identify(settings);

	const session = useMutableState<PracticeSession>(() => initialPractice(build, board.game));
	const sessionId = identify(session);

	useEffect(() => {
		board.reset();
		dealPractice(session, build, settings.config.handling);

		return () => stopPractice(session);
	}, [boardId, sessionId, build, settingsId]);

	const onDeal = useCallback(
		() => dealPractice(session, build, settings.config.handling),
		[sessionId, build, settingsId],
	);

	const onFilter = useCallback(
		(filter: OrderFilter) => setPracticeFilter(session, build, settings.config.handling, filter),
		[sessionId, build, settingsId],
	);

	const onRetry = useCallback(() => {
		if (session.status === "mistake") retryMistake(session);
		else restartOrder(session);
	}, [sessionId]);

	const onRestart = useCallback(() => restartOrder(session), [sessionId]);

	const onImpossible = useCallback(
		() => declareImpossible(session, build, settings.config.handling),
		[sessionId, build, settingsId],
	);

	return { session, onDeal, onFilter, onRetry, onRestart, onImpossible };
};
