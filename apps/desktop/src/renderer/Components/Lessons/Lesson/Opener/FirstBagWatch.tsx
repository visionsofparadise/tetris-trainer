import { scope } from "opshot/react";
import { useMemo } from "react";
import { useCue } from "../../../../hooks/useCue";
import { PAUSE_HINT, usePause } from "../../../../hooks/usePause";
import { useAutoDeal } from "../hooks/useAutoDeal";
import { LessonBoard } from "../LessonBoard";
import { LessonShell } from "../LessonShell";
import { NarrationList } from "../NarrationList";
import { NextButton } from "../NextButton";
import { Segmented } from "../Segmented";
import { SpeedSlider } from "../SpeedSlider";
import { BannerCard, type Banner } from "./BannerCard";
import { useBuildWatch, type BuildWatch } from "./hooks/useBuildWatch";
import { OrderLabel } from "./OrderLabel";
import { decisionMarks } from "./utils/decisionMarks";
import { NO_FILL } from "./utils/finish";
import { ORDER_OPTIONS } from "./utils/orderOptions";
import { impossibleReason } from "./utils/planner";
import type { Build } from "./models/Build";
import type { AppContext } from "../../../../models/AppContext";
import type { Lesson, LessonScreenProps } from "../../../../models/Lesson";
import type { View } from "../../../../models/View";

const SPEED_STEPS: ReadonlyArray<number> = [0.5, 0.75, 1, 1.5, 2, 3, 4, 6, 8];

const WATCH_HINTS = [PAUSE_HINT];

const IMPOSSIBLE_READ_DELAY_MS = 5000;

interface WatchViewProps extends BuildWatch {
	readonly build: Build;
	readonly lesson: Lesson;
	readonly view: View;
	readonly onNavigate: (view: View) => void;
	readonly context: AppContext;
}

const WatchView = scope<WatchViewProps>(
	({ session, onDeal, onFilter, onSpeed, build, lesson, view, onNavigate, context }) => {
		const { isDone, isFillable, round, category, order, decisions, index, clears } = session;
		const current = decisions[index];
		const { title } = lesson;

		useCue(context.sound, "success", clears);

		useAutoDeal(isDone, round, onDeal, IMPOSSIBLE_READ_DELAY_MS);

		const pause = usePause(context);
		const marks = decisionMarks(current);
		const reasons = useMemo(() => decisions.map((decision) => decision.reason), [decisions]);

		const banner = useMemo((): Banner | null => {
			if (category === "impossible")
				return { tone: "info", title: `${title} isn't possible`, detail: impossibleReason(build, order) };

			return isDone && !isFillable
				? { tone: "info", title: "The perfect clear isn't possible", detail: NO_FILL }
				: null;
		}, [category, title, build, order, isDone, isFillable]);

		return (
			<LessonShell
				lesson={lesson}
				view={view}
				onNavigate={onNavigate}
				context={context}
				pause={pause}
				hints={WATCH_HINTS}
				panel={
					<>
						<div className="flex flex-col gap-4">
							<Segmented label="Orders" options={ORDER_OPTIONS} value={session.filter} onChange={onFilter} />
							<SpeedSlider steps={SPEED_STEPS} value={session.speed} onChange={onSpeed} />
						</div>
						<OrderLabel category={category} order={order} />
						<NarrationList lines={reasons} current={index} />
						<NextButton label="New order" onClick={onDeal} />
					</>
				}
			>
				<LessonBoard
					game={session.game}
					control={isDone ? "none" : "demo"}
					context={context}
					marks={marks}
					pause={pause}
					clears={clears}
				>
					{banner && <BannerCard banner={banner} />}
				</LessonBoard>
			</LessonShell>
		);
	},
);

interface FirstBagWatchProps extends LessonScreenProps {
	readonly build: Build;
}

export function FirstBagWatch({ build, lesson, view, onNavigate, context }: FirstBagWatchProps) {
	const { session, onDeal, onFilter, onSpeed } = useBuildWatch(build);

	return (
		<WatchView
			session={session}
			onDeal={onDeal}
			onFilter={onFilter}
			onSpeed={onSpeed}
			build={build}
			lesson={lesson}
			view={view}
			onNavigate={onNavigate}
			context={context}
		/>
	);
}
