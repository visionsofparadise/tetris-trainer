import { randomSeed } from "./randomSeed";
import type { MistakePolicy } from "./drillRecovery";
import type { DrillCallbacks, DrillJudgement } from "./drillSession";
import type { WatchDeal } from "./drillWatch";
import type { Drill, DrillStage, JudgeContext, WatchRound } from "../models/Drill";

type Ruling<S> = Awaited<ReturnType<Drill<S>["judge"]>>;

export const firstState = <S, T extends DrillStage>(drill: Drill<S, T>): S => {
	const [stage] = drill.stages;

	if (stage === undefined) throw new Error("A drill needs at least one stage");

	return drill.start(stage, randomSeed());
};

export const drillCallbacks = <S, T extends DrillStage>(
	drill: Drill<S, T>,
	context: JudgeContext,
): DrillCallbacks<S> => {
	const { owns, delegate } = drill;

	const judgementOf = ({ verdict, next }: Ruling<S>): DrillJudgement<S> => {
		if (verdict.ok)
			return {
				ok: true,
				next,
				isRoundOver: drill.isRoundOver(next),
				passed: drill.isPassed(next) ? drill.stageOf(next).id : null,
			};

		const { ok, ...mistake } = verdict;

		return { ok, next, mistake };
	};

	return {
		deal: (state, round) => drill.deal(state, context.player, round),
		judge: (state, lock) => {
			const ruling = drill.judge(state, lock, context);

			return ruling instanceof Promise ? ruling.then(judgementOf) : judgementOf(ruling);
		},
		...(owns && { owns }),
		...(delegate && { delegate: (state, spawn) => delegate(state, spawn, context) }),
	};
};

export const drillPolicy = <S, T extends DrillStage>(drill: Drill<S, T>): MistakePolicy<S> => ({
	restart: (state) => {
		const stage = drill.stageOf(state);

		return stage.onMistake === "restart" ? drill.start(stage, randomSeed()) : null;
	},
	resumes: drill.onContinue === "resume",
});

export const watchDeal = (round: WatchRound): WatchDeal<WatchRound> => ({
	round,
	game: round.game,
	locks: round.locks,
	play: round.play,
});
