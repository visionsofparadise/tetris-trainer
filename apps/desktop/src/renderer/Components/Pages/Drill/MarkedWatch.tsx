import { scope } from "opshot/react";
import { useDrillWatch } from "./hooks/useDrillWatch";
import { DrillWatch } from "./Watch";
import type { MarkedRound } from "./models/MarkedRound";
import type { WatchDeal } from "./models/WatchDeal";
import type { AppContext } from "../../../models/AppContext";

const NO_NARRATION: ReadonlyArray<string> = [];

interface MarkedWatchProps {
	readonly deal: (count: number) => WatchDeal<MarkedRound>;
	readonly caption: string;
	readonly next: string;
	readonly context: AppContext;
}

export const MarkedWatch = scope<MarkedWatchProps>(({ deal, caption, next, context }) => {
	const watch = useDrillWatch(deal, context);
	const { round } = watch.session;

	return (
		<DrillWatch
			watch={watch}
			caption={caption}
			next={next}
			lines={round?.narration ?? NO_NARRATION}
			marks={round?.marks}
			showNext={false}
			context={context}
		/>
	);
});
