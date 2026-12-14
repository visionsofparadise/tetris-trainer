import { scope } from "opshot/react";
import { useMemo, type ReactNode } from "react";
import { shortestRoutes } from "../../../logic/routes";
import { playerOf } from "../Drill/utils/player";
import { RouteDemo } from "./RouteDemo";
import { finesseNotes } from "./utils/finesseNotes";
import { routeScript } from "./utils/routeScript";
import { pieceSetup, targetMarks } from "./utils/targets";
import type { SlideDemo } from "./utils/demos";
import type { AppContext } from "../../../models/AppContext";
import type { BoardNote } from "../../../models/Board";

interface FinesseSlideProps {
	readonly title: ReactNode;
	readonly demos: ReadonlyArray<SlideDemo>;
	readonly children: ReactNode;
	readonly context: AppContext;
}

export const FinesseSlide = scope<FinesseSlideProps>(({ demos, children, context }) => {
	const { allow180 } = playerOf(context.settings.config);

	const routes = useMemo(
		() =>
			demos.map(({ target, route }) => ({
				setup: pieceSetup(target.mino),
				steps: routeScript(route === "minimal" ? (shortestRoutes(target, { allow180 })[0] ?? []) : route),
				marks: targetMarks(target),
			})),
		[demos, allow180],
	);

	const notes = useMemo(
		(): ReadonlyArray<BoardNote> =>
			finesseNotes(children, allow180).map((text) => ({ text, tone: "lime", targets: [] })),
		[children, allow180],
	);

	return <RouteDemo key={String(allow180)} demos={routes} notes={notes} context={context} />;
});
