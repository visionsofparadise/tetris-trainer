import {
	dealDrill,
	hasResume,
	restartPiece,
	resumeDrill,
	retryMistake,
	startDrill,
	type DrillSession,
} from "./drillSession";
import type { DrillCallbacks } from "../models/DrillCallbacks";
import type { MistakePolicy } from "../models/MistakePolicy";
import type { PracticeMode } from "../models/PracticeMode";

type Recover = <S>(session: DrillSession<S>, callbacks: DrillCallbacks<S>, policy: MistakePolicy<S>) => void;

const restartRun = <S>(
	session: DrillSession<S>,
	callbacks: DrillCallbacks<S>,
	{ restart }: MistakePolicy<S>,
): boolean => {
	const fresh = restart(session.state);

	if (fresh === null) return false;

	startDrill(session, callbacks, fresh);

	return true;
};

export const continueDrill: Recover = (session, callbacks, policy) => {
	if (restartRun(session, callbacks, policy)) return;

	if (!policy.resumes || !resumeDrill(session, callbacks)) dealDrill(session, callbacks, "next");
};

export const retryDrill: Recover = (session, callbacks, policy) => {
	if (restartRun(session, callbacks, policy)) return;

	if (session.status === "playing") restartPiece(session, callbacks);
	else retryMistake(session, callbacks);
};

export const canResume = <S>(session: DrillSession<S>, { isRestart, resumes }: PracticeMode): boolean =>
	session.status === "mistake" && !isRestart && resumes && hasResume(session);
