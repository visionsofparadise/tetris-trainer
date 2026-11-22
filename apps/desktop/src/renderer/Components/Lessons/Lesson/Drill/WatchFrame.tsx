import { scope } from "opshot/react";
import { PAUSE_HINT, usePause } from "../../../../hooks/usePause";
import { LabelRow } from "../../../UI/LabelRow";
import { useAutoDeal } from "../hooks/useAutoDeal";
import { LessonBoard } from "../LessonBoard";
import { LessonShell } from "../LessonShell";
import { NarrationList } from "../NarrationList";
import { NextButton } from "../NextButton";
import { SpeedSlider } from "../SpeedSlider";
import type { DrillWatch } from "./hooks/useDrillWatch";
import type { LessonScreenProps } from "../../../../models/Lesson";
import type { BoardMark } from "../../../Play/Board";
import type { BoardOverlay } from "../../../Play/Board";

const SPEED_STEPS: ReadonlyArray<number> = [0.5, 0.75, 1];

const WATCH_HINTS = [PAUSE_HINT];

const NEXT_ROUND_DELAY_MS = 1000;

interface WatchFrameProps extends LessonScreenProps {
	readonly watch: DrillWatch<unknown>;
	readonly caption: string;
	readonly next: string;
	readonly lines: ReadonlyArray<string>;
	readonly marks?: ReadonlyArray<BoardMark>;
	readonly overlays?: ReadonlyArray<BoardOverlay>;
	readonly showNext: boolean;
}

export const WatchFrame = scope<WatchFrameProps>(
	({ watch, caption, next, lines, marks, overlays, showNext, lesson, view, onNavigate, context }) => {
		const { session, onDeal, onSpeed } = watch;
		const { game, count, isDone, clears } = session;
		const pause = usePause(context);
		const { isPaused } = pause;

		useAutoDeal(isDone && !isPaused, count, onDeal, NEXT_ROUND_DELAY_MS);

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
						<LabelRow label={caption} />
						<NarrationList lines={lines} className="-mt-2" />
						<NextButton label={next} onClick={onDeal} />
					</>
				}
			>
				<LessonBoard
					game={game}
					control={isDone ? "none" : "demo"}
					context={context}
					marks={marks}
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
