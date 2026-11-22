import { scope } from "opshot/react";
import { useMemo } from "react";
import { useCue } from "../../../../hooks/useCue";
import { Board } from "../../../Play/Board";
import { BoardNotes } from "../BoardNotes";
import { SuccessFlash } from "../SuccessFlash";
import { slideNotes } from "../utils/slideNotes";
import { useBuildWatch } from "./hooks/useBuildWatch";
import type { BoardNote } from "../BoardNotes";
import type { BoardSlide } from "../Slide";
import type { Build } from "./models/Build";
import type { OrderFilter } from "./utils/orders";
import type { WatchSession } from "./utils/watchSession";
import type { PauseControl } from "../../../../hooks/usePause";
import type { AppContext } from "../../../../models/AppContext";

const DEMO_POOL: OrderFilter = "with-hold";

interface FirstBagDemoViewProps {
	readonly session: WatchSession;
	readonly notes: ReadonlyArray<BoardNote>;
	readonly pause: PauseControl;
	readonly context: AppContext;
}

const FirstBagDemoView = scope<FirstBagDemoViewProps>(({ session, notes, pause, context }) => {
	useCue(context.sound, "success", session.clears);

	return (
		<Board game={session.game} control="demo" context={context} pause={pause}>
			<BoardNotes notes={notes} />
			{session.clears > 0 && <SuccessFlash key={session.clears} />}
		</Board>
	);
});

interface FirstBagDemoProps {
	readonly build: Build;
	readonly slide: BoardSlide;
	readonly pause: PauseControl;
	readonly context: AppContext;
}

export function FirstBagDemo({ build, slide, pause, context }: FirstBagDemoProps) {
	const notes = useMemo(() => slideNotes(slide), [slide]);

	const { session } = useBuildWatch(build, DEMO_POOL);

	return <FirstBagDemoView session={session} notes={notes} pause={pause} context={context} />;
}
