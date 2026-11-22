import { scope } from "opshot/react";
import { useDrillWatch, type WatchHandle } from "./hooks/useDrillWatch";
import { useWatchControls } from "./hooks/useWatchControls";
import { WatchBoard } from "./WatchBoard";
import { WatchFrame } from "./WatchFrame";
import type { MarkedRound } from "./models/MarkedRound";
import type { WatchDeal } from "./models/WatchDeal";
import type { LessonScreenProps } from "../../../../models/Lesson";

const NO_NARRATION: ReadonlyArray<string> = [];

interface MarkedWatchProps extends LessonScreenProps {
	readonly deal: (count: number) => WatchDeal<MarkedRound>;
	readonly caption: string;
	readonly next: string;
}

interface MarkedWatchViewProps extends Omit<MarkedWatchProps, "deal"> {
	readonly watch: WatchHandle<MarkedRound>;
}

const MarkedWatchView = scope<MarkedWatchViewProps>(({ watch, caption, next, ...screen }) => {
	const { session } = watch;
	const { round } = session;
	const controls = useWatchControls(watch, screen.context);

	return (
		<WatchFrame
			controls={controls}
			caption={caption}
			next={next}
			lines={round?.narration ?? NO_NARRATION}
			{...screen}
		>
			<WatchBoard
				session={session}
				marks={round?.marks}
				showNext={false}
				pause={controls.pause}
				context={screen.context}
			/>
		</WatchFrame>
	);
});

export function MarkedWatch({ deal, ...rest }: MarkedWatchProps) {
	const watch = useDrillWatch(deal);

	return <MarkedWatchView watch={watch} {...rest} />;
}
