import { scope } from "opshot/react";
import { useCallback, useMemo } from "react";
import { useDrillWatch, type DrillWatch } from "../hooks/useDrillWatch";
import { WatchFrame } from "../WatchFrame";
import { wellOverlays } from "./utils/overlays";
import { wellsWatch } from "./utils/watch";
import type { WellStage } from "./utils/stages";
import type { LessonScreenProps } from "../../../../../models/Lesson";

interface WatchViewProps extends LessonScreenProps {
	readonly watch: DrillWatch<WellStage>;
}

const WatchView = scope<WatchViewProps>(({ watch, ...screen }) => {
	const { round: stage, board, lines } = watch.session;

	const overlays = useMemo(() => (stage ? wellOverlays(stage, board) : undefined), [stage, board]);

	return (
		<WatchFrame
			watch={watch}
			caption="Why this placement"
			next="Next run"
			lines={lines}
			overlays={overlays}
			showNext={true}
			{...screen}
		/>
	);
});

export function Watch(screen: LessonScreenProps) {
	const { search } = screen.context;

	const deal = useCallback((count: number) => wellsWatch(search, count), [search]);
	const watch = useDrillWatch(deal);

	return <WatchView watch={watch} {...screen} />;
}
