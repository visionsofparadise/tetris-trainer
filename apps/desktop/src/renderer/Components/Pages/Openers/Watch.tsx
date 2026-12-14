import { scope } from "opshot/react";
import { useMemo } from "react";
import { useAutoDeal } from "../hooks/useAutoDeal";
import { useBoardView } from "../hooks/useBoardView";
import { useCue } from "../hooks/useCue";
import { useLayout } from "../hooks/useLayout";
import { useSuccessFlash } from "../hooks/useSuccessFlash";
import { NarrationList } from "../UI/NarrationList";
import { NextButton } from "../UI/NextButton";
import { Segmented } from "../UI/Segmented";
import { SpeedSlider } from "../UI/SpeedSlider";
import { BannerCard, type Banner } from "./BannerCard";
import { useBuildWatch } from "./hooks/useBuildWatch";
import { OrderLabel } from "./OrderLabel";
import { decisionMarks } from "./utils/decisionMarks";
import { NO_FILL } from "./utils/finish";
import { ORDER_OPTIONS } from "./utils/orderOptions";
import { impossibleReason } from "./utils/planner";
import type { Build } from "./models/Build";
import type { AppContext } from "../../../models/AppContext";

const IMPOSSIBLE_READ_DELAY_MS = 5000;

interface OpenerWatchProps {
	readonly build: Build;
	readonly name: string;
	readonly context: AppContext;
}

export const OpenerWatch = scope<OpenerWatchProps>(({ build, name, context }) => {
	const { session, onDeal, onFilter, onSpeed } = useBuildWatch(build, context);
	const { isDone, isFillable, round, category, order, decisions, index, clears } = session;
	const current = decisions[index];

	useCue(context.sound, "success", clears);
	useAutoDeal(isDone, round, onDeal, IMPOSSIBLE_READ_DELAY_MS);

	const marks = useMemo(() => decisionMarks(current), [current]);
	const reasons = useMemo(() => decisions.map((decision) => decision.reason), [decisions]);

	useBoardView({ control: isDone ? "none" : "demo", marks }, context);
	useSuccessFlash(clears, context);

	const banner = useMemo((): Banner | null => {
		if (category === "impossible")
			return { tone: "info", title: `${name} isn't possible`, detail: impossibleReason(build, order) };

		return isDone && !isFillable
			? { tone: "info", title: "The perfect clear isn't possible", detail: NO_FILL }
			: null;
	}, [category, name, build, order, isDone, isFillable]);

	const card = useMemo(() => banner && <BannerCard banner={banner} />, [banner]);

	useLayout({ card }, context);

	return (
		<>
			<div className="flex flex-col gap-4">
				<Segmented label="Orders" options={ORDER_OPTIONS} value={session.filter} onChange={onFilter} />
				<SpeedSlider value={session.speed} onChange={onSpeed} />
			</div>
			<OrderLabel category={category} order={order} />
			<NarrationList lines={reasons} current={index} />
			<NextButton label="New order" onClick={onDeal} />
		</>
	);
});
