import { scope } from "opshot/react";
import { useMemo, type FC, type ReactNode } from "react";
import { useBoardView } from "../hooks/useBoardView";
import { useCue } from "../hooks/useCue";
import { useSuccessFlash } from "../hooks/useSuccessFlash";
import { slideNotes } from "../Slides/utils/slideNotes";
import { useBuildWatch } from "./hooks/useBuildWatch";
import type { Build } from "./models/Build";
import type { OrderFilter } from "./utils/orders";
import type { WatchSession } from "./utils/watchSession";
import type { AppContext } from "../../../models/AppContext";
import type { BoardNote } from "../../../models/Board";

const DEMO_POOL: OrderFilter = "with-hold";

interface DemoBoardProps {
	readonly session: WatchSession;
	readonly notes: ReadonlyArray<BoardNote>;
	readonly context: AppContext;
}

const DemoBoard = scope<DemoBoardProps>(({ session, notes, context }) => {
	const { clears } = session;

	useCue(context.sound, "success", clears);
	useSuccessFlash(clears, context);
	useBoardView({ control: "demo", notes }, context);

	return null;
});

interface OpenerDemoSlideProps {
	readonly title: ReactNode;
	readonly build: Build;
	readonly children?: ReactNode;
	readonly context: AppContext;
}

export const OpenerDemoSlide: FC<OpenerDemoSlideProps> = ({ build, children, context }) => {
	const notes = useMemo(() => slideNotes(children), []);
	const { session } = useBuildWatch(build, context, DEMO_POOL);

	return <DemoBoard session={session} notes={notes} context={context} />;
};
