import { scope } from "opshot/react";
import { useCallback } from "react";
import { useDrillWatch, type DrillWatch } from "../hooks/useDrillWatch";
import { playerOf } from "../utils/player";
import { WatchFrame } from "../WatchFrame";
import { finesseWatch, type FinesseWatchRound } from "./utils/watch";
import type { LessonScreenProps } from "../../../../../models/Lesson";

const NO_RULES: ReadonlyArray<string> = [];

interface WatchViewProps extends LessonScreenProps {
	readonly watch: DrillWatch<FinesseWatchRound>;
}

const WatchView = scope<WatchViewProps>(({ watch, ...screen }) => {
	const { round } = watch.session;

	return (
		<WatchFrame
			watch={watch}
			caption="Why these keys"
			next="Next piece"
			lines={round?.rules ?? NO_RULES}
			marks={round?.marks}
			showNext={false}
			{...screen}
		/>
	);
});

export function Watch(screen: LessonScreenProps) {
	const { settings } = screen.context;

	const deal = useCallback(() => finesseWatch(playerOf(settings.config)), [settings]);
	const watch = useDrillWatch(deal);

	return <WatchView watch={watch} {...screen} />;
}
