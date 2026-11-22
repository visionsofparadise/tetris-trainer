import { PAUSE_HINT } from "../../../../hooks/usePause";
import { LabelRow } from "../../../UI/LabelRow";
import { LessonShell } from "../LessonShell";
import { NarrationList } from "../NarrationList";
import { NextButton } from "../NextButton";
import { SpeedSlider } from "../SpeedSlider";
import type { WatchControls } from "./hooks/useWatchControls";
import type { LessonScreenProps } from "../../../../models/Lesson";
import type { ReactNode } from "react";

const SPEED_STEPS: ReadonlyArray<number> = [0.5, 0.75, 1];

const WATCH_HINTS = [PAUSE_HINT];

interface WatchFrameProps extends LessonScreenProps {
	readonly controls: WatchControls;
	readonly caption: string;
	readonly next: string;
	readonly lines: ReadonlyArray<string>;
	readonly children: ReactNode;
}

export function WatchFrame({
	controls,
	caption,
	next,
	lines,
	children,
	lesson,
	view,
	onNavigate,
	context,
}: WatchFrameProps) {
	const { pause, speed, onSpeed, onDeal } = controls;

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
					<SpeedSlider steps={SPEED_STEPS} value={speed} onChange={onSpeed} />
					<LabelRow label={caption} />
					<NarrationList lines={lines} className="-mt-2" />
					<NextButton label={next} onClick={onDeal} />
				</>
			}
		>
			{children}
		</LessonShell>
	);
}
