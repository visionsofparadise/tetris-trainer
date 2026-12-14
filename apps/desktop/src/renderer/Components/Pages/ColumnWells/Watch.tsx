import { scope } from "opshot/react";
import { useCallback, useMemo } from "react";
import { useDrillWatch } from "../Drill/hooks/useDrillWatch";
import { DrillWatch } from "../Drill/Watch";
import { wellOverlays } from "./utils/overlays";
import { wellsWatch } from "./utils/watch";
import type { WellStage } from "./utils/stages";
import type { AppContext } from "../../../models/AppContext";

interface WellsWatchProps {
	readonly stage: WellStage;
	readonly context: AppContext;
}

export const WellsWatch = scope<WellsWatchProps>(({ stage, context }) => {
	const { search } = context;

	const deal = useCallback(() => wellsWatch(search, stage), [search, stage]);
	const watch = useDrillWatch(deal, context);
	const { round, board, lines } = watch.session;

	const overlays = useMemo(() => (round ? wellOverlays(round, board) : undefined), [round, board]);

	return (
		<DrillWatch
			watch={watch}
			caption="Why this placement"
			next="Next run"
			lines={lines}
			overlays={overlays}
			showNext
			context={context}
		/>
	);
});
