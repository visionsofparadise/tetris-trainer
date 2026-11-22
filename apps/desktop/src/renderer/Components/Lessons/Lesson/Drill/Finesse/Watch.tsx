import { useCallback } from "react";
import { MarkedWatch } from "../MarkedWatch";
import { playerOf } from "../utils/player";
import { finesseWatch } from "./utils/watch";
import type { LessonScreenProps } from "../../../../../models/Lesson";

export function Watch(screen: LessonScreenProps) {
	const { settings } = screen.context;

	const deal = useCallback(() => finesseWatch(playerOf(settings.config)), [settings]);

	return <MarkedWatch deal={deal} caption="Why these keys" next="Next piece" {...screen} />;
}
