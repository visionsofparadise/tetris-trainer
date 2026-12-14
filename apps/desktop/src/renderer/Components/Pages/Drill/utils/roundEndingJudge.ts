import type { DrillJudgement, DrillLock } from "../models/DrillCallbacks";

type Judge<S> = (state: S, lock: DrillLock) => DrillJudgement<S>;

export const roundEndingJudge =
	<S>(judge: Judge<S>): Judge<S> =>
	(state, lock) => {
		try {
			return judge(state, lock);
		} catch (error) {
			console.error("A drill judgement failed, so the round ends", error);

			return { ok: true, next: state, isRoundOver: true, passed: null };
		}
	};
