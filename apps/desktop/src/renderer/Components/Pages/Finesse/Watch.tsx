import { useCallback, type FC } from "react";
import { MarkedWatch } from "../Drill/MarkedWatch";
import { playerOf } from "../Drill/utils/player";
import { finesseWatch } from "./utils/watch";
import type { AppContext } from "../../../models/AppContext";

interface FinesseWatchProps {
	readonly context: AppContext;
}

export const FinesseWatch: FC<FinesseWatchProps> = ({ context }) => {
	const { settings } = context;

	const deal = useCallback(() => finesseWatch(playerOf(settings.config)), [settings]);

	return <MarkedWatch deal={deal} caption="Why these keys" next="Next piece" context={context} />;
};
