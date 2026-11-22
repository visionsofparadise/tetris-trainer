import {
	dealDrill,
	restartPiece,
	resumeDrill,
	retryMistake,
	startDrill,
	type DrillCallbacks,
	type DrillSession,
} from "./drillSession";

export interface MistakePolicy<S> {
	readonly restart: (state: S) => S | null;
	readonly resumes: boolean;
}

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
