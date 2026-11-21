import { createMutableState } from "opshot";
import { scope } from "opshot/react";
import { useCallback, useEffect, useMemo, useState } from "react";
import { useCue } from "../../../../hooks/useCue";
import { PAUSE_HINT, usePause } from "../../../../hooks/usePause";
import {
	dealWatch,
	initialWatch,
	setWatchFilter,
	setWatchSpeed,
	type WatchSession,
} from "../../../../lessons/opener/watchSession";
import { decisionMarks } from "../../../../utils/decisionMarks";
import { CATEGORY_SHORT_LABELS, ORDER_OPTIONS } from "../../../../utils/orderOptions";
import { PlayArea } from "../../../Board/PlayArea";
import { SuccessFlash } from "../../../Board/SuccessFlash";
import { LabelRow } from "../../../UI/LabelRow";
import { LessonShell } from "../LessonShell";
import { NarrationList } from "../NarrationList";
import { NextButton } from "../NextButton";
import { Segmented } from "../Segmented";
import { SpeedSlider } from "../SpeedSlider";
import { BannerCard } from "./BannerCard";
import { OrderGlyphs } from "./OrderGlyphs";
import type { Opener } from "../../../../lessons/opener/Opener";
import type { AppContext } from "../../../../models/AppContext";
import type { Lesson, LessonScreenProps } from "../../../../models/Lesson";
import type { View } from "../../../../models/View";

const SPEED_STEPS: ReadonlyArray<number> = [0.5, 0.75, 1, 1.5, 2, 3, 4, 6, 8];

const WATCH_HINTS = [PAUSE_HINT];

const IMPOSSIBLE_READ_DELAY_MS = 5000;

interface WatchViewProps {
	readonly session: WatchSession;
	readonly onDeal: () => void;
	readonly onFilter: (filter: WatchSession["filter"]) => void;
	readonly onSpeed: (speed: number) => void;
	readonly lesson: Lesson;
	readonly view: View;
	readonly onNavigate: (view: View) => void;
	readonly context: AppContext;
}

const WatchView = scope<WatchViewProps>(({ session, onDeal, onFilter, onSpeed, lesson, view, onNavigate, context }) => {
	const { isDone, round, category, decisions, index, banner, clears } = session;
	const current = decisions[index];

	useCue(context.sound, "success", clears);

	useEffect(() => {
		if (!isDone) return;

		const timeout = setTimeout(onDeal, IMPOSSIBLE_READ_DELAY_MS);

		return () => clearTimeout(timeout);
	}, [isDone, round, onDeal]);

	const pause = usePause(context);
	const marks = decisionMarks(current);
	const reasons = useMemo(() => decisions.map((decision) => decision.reason), [decisions]);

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
					<LabelRow
						label={`Order · ${CATEGORY_SHORT_LABELS[category]}`}
						detail={<OrderGlyphs order={session.order} />}
						tone={category === "impossible" ? "pink" : "lime"}
					/>
					<NarrationList lines={reasons} current={index} />
					<NextButton label="New order" onClick={onDeal} />
				</>
			}
		>
			<PlayArea game={session.game} control={isDone ? "none" : "demo"} context={context} marks={marks} pause={pause}>
				{banner && <BannerCard banner={banner} />}
				{clears > 0 && <SuccessFlash key={clears} />}
			</PlayArea>
		</LessonShell>
	);
});

interface OpenerWatchProps extends LessonScreenProps {
	readonly opener: Opener;
}

export function OpenerWatch({ opener, lesson, view, onNavigate, context }: OpenerWatchProps) {
	const [session] = useState(() => {
		const created = createMutableState<WatchSession>(initialWatch(opener));

		dealWatch(created, opener);

		return created;
	});

	const handleDeal = useCallback(() => dealWatch(session, opener), [session, opener]);

	const handleFilter = useCallback(
		(filter: WatchSession["filter"]) => setWatchFilter(session, opener, filter),
		[session, opener],
	);

	const handleSpeed = useCallback((speed: number) => setWatchSpeed(session, speed), [session]);

	return (
		<WatchView
			session={session}
			onDeal={handleDeal}
			onFilter={handleFilter}
			onSpeed={handleSpeed}
			lesson={lesson}
			view={view}
			onNavigate={onNavigate}
			context={context}
		/>
	);
}
