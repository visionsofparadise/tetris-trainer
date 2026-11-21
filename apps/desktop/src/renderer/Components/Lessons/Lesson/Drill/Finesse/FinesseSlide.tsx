import { finesseRoutes } from "@tetris-trainer/game";
import { useMemo } from "react";
import { BoardNotes } from "../../../../Board/BoardNotes";
import { playerOf } from "../utils/player";
import { RouteDemo } from "./RouteDemo";
import { routeScript } from "./utils/routeScript";
import { slideNotes, type FinesseSlide as Slide } from "./utils/slides";
import { pieceSetup, targetMarks } from "./utils/targets";
import type { AppContext } from "../../../../../models/AppContext";
import type { BoardNote } from "../../../../../models/BoardNote";
import type { PauseControl } from "../../../../../models/PauseControl";

interface FinesseSlideProps {
	readonly slide: Slide;
	readonly pause: PauseControl;
	readonly context: AppContext;
}

export function FinesseSlide({ slide, pause, context }: FinesseSlideProps) {
	const { allow180 } = playerOf(context.settings.config);

	const demos = useMemo(
		() =>
			slide.demos.map(({ target, route }) => ({
				setup: pieceSetup(target.mino),
				steps: routeScript(route === "minimal" ? (finesseRoutes(target, { allow180 })[0] ?? []) : route),
				marks: targetMarks(target),
			})),
		[slide, allow180],
	);

	const notes = useMemo(
		(): ReadonlyArray<BoardNote> => slideNotes(slide, allow180).map((text) => ({ text, tone: "lime", targets: [] })),
		[slide, allow180],
	);

	return (
		<RouteDemo key={`${slide.title} ${allow180}`} demos={demos} pause={pause} context={context}>
			<BoardNotes notes={notes} />
		</RouteDemo>
	);
}
