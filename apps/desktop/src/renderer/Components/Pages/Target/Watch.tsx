import { useCallback, type FC } from "react";
import { MarkedWatch } from "../Drill/MarkedWatch";
import { targetWatch } from "./utils/watch";
import type { FamilyId } from "./utils/families";
import type { AppContext } from "../../../models/AppContext";

interface TargetWatchProps {
	readonly families: ReadonlyArray<FamilyId>;
	readonly context: AppContext;
}

export const TargetWatch: FC<TargetWatchProps> = ({ families, context }) => {
	const deal = useCallback(
		(count: number) => targetWatch(families[count % families.length] ?? "hard-drop"),
		[families],
	);

	return <MarkedWatch deal={deal} caption="The move" next="Next board" context={context} />;
};
