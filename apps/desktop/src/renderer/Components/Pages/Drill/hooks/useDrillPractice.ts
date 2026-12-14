import { identify } from "opshot";
import { useMutableState } from "opshot/react";
import { useCallback, useEffect, useMemo } from "react";
import { continueDrill, retryDrill } from "../utils/drillRecovery";
import { createDrillSession, dealDrill, startDrill, stopDrill, type DrillSession } from "../utils/drillSession";
import type { AppContext } from "../../../../models/AppContext";
import type { DrillCallbacks } from "../models/DrillCallbacks";
import type { MistakePolicy } from "../models/MistakePolicy";

export interface PracticeHandle<S> {
	readonly session: DrillSession<S>;
	readonly onRetry: () => void;
	readonly onContinue: () => void;
	readonly onReset: () => void;
	readonly onStart: (state: S) => void;
}

export const useDrillPractice = <S>(
	start: () => S,
	callbacks: () => DrillCallbacks<S>,
	policy: MistakePolicy<S>,
	context: AppContext,
): PracticeHandle<S> => {
	const { board } = context;
	const boardId = identify(board);
	const session = useMutableState<DrillSession<S>>(() => createDrillSession(start(), board.game));
	const sessionId = identify(session);

	useEffect(() => {
		board.reset();
		dealDrill(session, callbacks(), "same");

		return () => stopDrill(session);
	}, [boardId, sessionId, callbacks]);

	const onRetry = useCallback(() => retryDrill(session, callbacks(), policy), [sessionId, callbacks, policy]);

	const onContinue = useCallback(() => {
		if (session.status === "mistake") continueDrill(session, callbacks(), policy);
	}, [sessionId, callbacks, policy]);

	const onReset = useCallback(
		() => startDrill(session, callbacks(), policy.reset(session.state)),
		[sessionId, callbacks, policy],
	);

	const onStart = useCallback((state: S) => startDrill(session, callbacks(), state), [sessionId, callbacks]);

	return useMemo(
		() => ({ session, onRetry, onContinue, onReset, onStart }),
		[session, onRetry, onContinue, onReset, onStart],
	);
};
