import { scope } from "opshot/react";
import { useCallback } from "react";
import { useDrillWatch, type DrillWatch } from "../hooks/useDrillWatch";
import { WatchFrame } from "../WatchFrame";
import { targetWatch, type TargetWatchRound } from "./utils/watch";
import type { FamilyId } from "./utils/families";
import type { LessonScreenProps } from "../../../../../models/Lesson";

const NO_NARRATION: ReadonlyArray<string> = [];

interface WatchViewProps extends LessonScreenProps {
	readonly watch: DrillWatch<TargetWatchRound>;
}

const WatchView = scope<WatchViewProps>(({ watch, ...screen }) => {
	const { round } = watch.session;

	return (
		<WatchFrame
			watch={watch}
			caption="The move"
			next="Next board"
			lines={round?.narration ?? NO_NARRATION}
			marks={round?.marks}
			showNext={false}
			{...screen}
		/>
	);
});

interface TargetWatchProps extends LessonScreenProps {
	readonly families: ReadonlyArray<FamilyId>;
}

export function TargetWatch({ families, ...screen }: TargetWatchProps) {
	const deal = useCallback(
		(count: number) => targetWatch(families[count % families.length] ?? "hard-drop"),
		[families],
	);
	const watch = useDrillWatch(deal);

	return <WatchView watch={watch} {...screen} />;
}
