import { createMutableState } from "opshot";
import { useCallback, useEffect, useMemo, useState } from "react";
import { continueDrill, retryDrill } from "../utils/drillRecovery";
import { createDrillSession, dealDrill, startDrill, stopDrill, type DrillSession } from "../utils/drillSession";
import type { DrillCallbacks } from "../models/DrillCallbacks";
import type { MistakePolicy } from "../models/MistakePolicy";

export interface PracticeHandle<S> {
	readonly session: DrillSession<S>;
	readonly onRetry: () => void;
	readonly onContinue: () => void;
	readonly onStart: (state: S) => void;
}

export const useDrillPractice = <S>(
	start: () => S,
	callbacks: () => DrillCallbacks<S>,
	policy: MistakePolicy<S>,
): PracticeHandle<S> => {
	const [session] = useState(() => createMutableState<DrillSession<S>>(createDrillSession(start())));

	useEffect(() => {
		dealDrill(session, callbacks(), "same");

		return () => stopDrill(session);
	}, [session, callbacks]);

	const onRetry = useCallback(() => retryDrill(session, callbacks(), policy), [session, callbacks, policy]);

	const onContinue = useCallback(() => {
		if (session.status === "mistake") continueDrill(session, callbacks(), policy);
	}, [session, callbacks, policy]);

	const onStart = useCallback((state: S) => startDrill(session, callbacks(), state), [session, callbacks]);

	return useMemo(() => ({ session, onRetry, onContinue, onStart }), [session, onRetry, onContinue, onStart]);
};
