import { useCallback } from "react";
import { MarkedWatch } from "../MarkedWatch";
import { targetWatch } from "./utils/watch";
import type { FamilyId } from "./utils/families";
import type { LessonScreenProps } from "../../../../../models/Lesson";

interface TargetWatchProps extends LessonScreenProps {
	readonly families: ReadonlyArray<FamilyId>;
}

export function TargetWatch({ families, ...screen }: TargetWatchProps) {
	const deal = useCallback(
		(count: number) => targetWatch(families[count % families.length] ?? "hard-drop"),
		[families],
	);

	return <MarkedWatch deal={deal} caption="The move" next="Next board" {...screen} />;
}
