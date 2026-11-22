import { createMutableState } from "opshot";
import { scope } from "opshot/react";
import { useCallback, useEffect, useMemo, useState } from "react";
import { PAUSE_HINT, usePause } from "../../../../hooks/usePause";
import { LabelRow } from "../../../UI/LabelRow";
import { useAutoDeal } from "../hooks/useAutoDeal";
import { LessonBoard } from "../LessonBoard";
import { LessonShell } from "../LessonShell";
import { NarrationList } from "../NarrationList";
import { NextButton } from "../NextButton";
import { SpeedSlider } from "../SpeedSlider";
import { watchDeal } from "./utils/drillAdapter";
import {
	createDrillWatch,
	dealDrillWatch,
	setDrillWatchSpeed,
	stopDrillWatch,
	type DrillWatchSession,
} from "./utils/drillWatch";
import { playerOf } from "./utils/player";
import type { DealWatch, DrillWords, WatchRound } from "./models/Drill";
import type { AppContext } from "../../../../models/AppContext";
import type { Lesson, LessonScreenProps } from "../../../../models/Lesson";
import type { View } from "../../../../models/View";
import type { BoardMark } from "../../../Play/Board";
import type { BoardOverlay } from "../../../Play/Board";

const NO_MARKS: ReadonlyArray<BoardMark> = [];

const NO_OVERLAYS: ReadonlyArray<BoardOverlay> = [];

const SPEED_STEPS: ReadonlyArray<number> = [0.5, 0.75, 1];

const WATCH_HINTS = [PAUSE_HINT];

const NEXT_ROUND_DELAY_MS = 1000;

interface WatchViewProps {
	readonly session: DrillWatchSession<WatchRound>;
	readonly onDeal: () => void;
	readonly onSpeed: (speed: number) => void;
	readonly words: DrillWords;
	readonly showNext: boolean;
	readonly lesson: Lesson;
	readonly view: View;
	readonly onNavigate: (view: View) => void;
	readonly context: AppContext;
}

const WatchView = scope<WatchViewProps>(
	({ session, onDeal, onSpeed, words, showNext, lesson, view, onNavigate, context }) => {
		const { game, count, round, board, lines, isDone, clears } = session;
		const pause = usePause(context);
		const { isPaused } = pause;

		useAutoDeal(isDone && !isPaused, count, onDeal, NEXT_ROUND_DELAY_MS);

		const overlays = useMemo(() => round?.overlays?.(board) ?? NO_OVERLAYS, [round, board]);
		const narration = useMemo(() => [...(round?.narration ?? []), ...lines], [round, lines]);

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
						<SpeedSlider steps={SPEED_STEPS} value={session.speed} onChange={onSpeed} />
						<LabelRow label={words.why} />
						<NarrationList lines={narration} className="-mt-2" />
						<NextButton label={words.next} onClick={onDeal} />
					</>
				}
			>
				<LessonBoard
					game={game}
					control={isDone ? "none" : "demo"}
					context={context}
					marks={round?.marks ?? NO_MARKS}
					overlays={overlays}
					display={isDone ? "board" : "play"}
					pause={pause}
					showNext={showNext}
					clears={clears}
				/>
			</LessonShell>
		);
	},
);

interface DrillWatchProps extends LessonScreenProps {
	readonly watch: DealWatch;
	readonly words: DrillWords;
	readonly showNext: boolean;
}

export function DrillWatch({ watch, words, showNext, lesson, view, onNavigate, context }: DrillWatchProps) {
	const { settings, search } = context;

	const [session] = useState(() => createMutableState<DrillWatchSession<WatchRound>>(createDrillWatch()));

	const handleDeal = useCallback(
		() => dealDrillWatch(session, watchDeal(watch(playerOf(settings.config), search, session.count))),
		[session, watch, settings, search],
	);

	useEffect(() => {
		handleDeal();

		return () => stopDrillWatch(session);
	}, [session, handleDeal]);

	const handleSpeed = useCallback((speed: number) => setDrillWatchSpeed(session, speed), [session]);

	return (
		<WatchView
			session={session}
			onDeal={handleDeal}
			onSpeed={handleSpeed}
			words={words}
			showNext={showNext}
			lesson={lesson}
			view={view}
			onNavigate={onNavigate}
			context={context}
		/>
	);
}
