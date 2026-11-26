import { scope } from "opshot/react";
import { useCallback, useMemo } from "react";
import { useDrillWatch, type WatchHandle } from "../hooks/useDrillWatch";
import { useWatchControls } from "../hooks/useWatchControls";
import { WatchBoard } from "../WatchBoard";
import { WatchFrame } from "../WatchFrame";
import { wellOverlays } from "./utils/overlays";
import { wellsWatch } from "./utils/watch";
import type { WellStage } from "./utils/stages";
import type { LessonScreenProps } from "../../../../../models/Lesson";

interface WatchViewProps extends LessonScreenProps {
	readonly watch: WatchHandle<WellStage>;
}

const WatchView = scope<WatchViewProps>(({ watch, ...screen }) => {
	const { context } = screen;
	const { session } = watch;
	const { round: stage, board, lines } = session;

	const overlays = useMemo(() => (stage ? wellOverlays(stage, board) : undefined), [stage, board]);
	const controls = useWatchControls(watch, context);

	return (
		<WatchFrame controls={controls} caption="Why this placement" next="Next run" lines={lines} {...screen}>
			<WatchBoard session={session} overlays={overlays} showNext={true} pause={controls.pause} context={context} />
		</WatchFrame>
	);
});

interface WatchProps extends LessonScreenProps {
	readonly stage: WellStage;
}

export function Watch({ stage, ...screen }: WatchProps) {
	const { search } = screen.context;

	const deal = useCallback(() => wellsWatch(search, stage), [search, stage]);
	const watch = useDrillWatch(deal);

	return <WatchView watch={watch} {...screen} />;
}
