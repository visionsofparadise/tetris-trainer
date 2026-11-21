import { createMutableState } from "opshot";
import { scope } from "opshot/react";
import { useMemo, useState } from "react";
import { useCue } from "../../../../hooks/useCue";
import { BoardNotes } from "../../../Board/BoardNotes";
import { PlayArea } from "../../../Board/PlayArea";
import { SuccessFlash } from "../../../Board/SuccessFlash";
import { slideNotes } from "../utils/slideNotes";
import { dealWatch, initialWatch, type WatchSession } from "./utils/watchSession";
import type { Opener } from "./models/Opener";
import type { OrderFilter } from "./utils/orders";
import type { PauseControl } from "../../../../hooks/usePause";
import type { AppContext } from "../../../../models/AppContext";
import type { BoardNote } from "../../../../models/BoardNote";
import type { BoardSlide } from "../models/BoardSlide";

const DEMO_POOL: OrderFilter = "with-hold";

interface LearnDemoViewProps {
	readonly session: WatchSession;
	readonly notes: ReadonlyArray<BoardNote>;
	readonly pause: PauseControl;
	readonly context: AppContext;
}

const LearnDemoView = scope<LearnDemoViewProps>(({ session, notes, pause, context }) => {
	useCue(context.sound, "success", session.clears);

	return (
		<PlayArea game={session.game} control="demo" context={context} pause={pause}>
			<BoardNotes notes={notes} />
			{session.clears > 0 && <SuccessFlash key={session.clears} />}
		</PlayArea>
	);
});

interface LearnDemoProps {
	readonly opener: Opener;
	readonly slide: BoardSlide;
	readonly pause: PauseControl;
	readonly context: AppContext;
}

export function LearnDemo({ opener, slide, pause, context }: LearnDemoProps) {
	const notes = useMemo(() => slideNotes(slide), [slide]);

	const [session] = useState(() => {
		const created = createMutableState<WatchSession>(initialWatch(opener));

		created.filter = DEMO_POOL;
		dealWatch(created, opener);

		return created;
	});

	return <LearnDemoView session={session} notes={notes} pause={pause} context={context} />;
}
