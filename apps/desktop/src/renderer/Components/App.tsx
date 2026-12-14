import { useMemo, type FC } from "react";
import { createBoard } from "../models/Board";
import { createLayoutState } from "../models/LayoutState";
import { createNavigationState } from "../models/NavigationState";
import { createSettings } from "../models/Settings";
import { createSound } from "../utils/createSound";
import { mainEvents } from "../utils/mainEventsOfWindow";
import { restoreNavigation } from "../utils/navigation";
import { createWorkerSearch } from "../utils/workerSearch";
import { Layout } from "./Layout";
import { Pages } from "./Pages";
import { VIEWS } from "./Pages/utils/pages";
import type { AppContext } from "../models/AppContext";

interface AppProps {
	readonly savedSettings: string | null;
}

export const App: FC<AppProps> = ({ savedSettings }) => {
	const context = useMemo<AppContext>(() => {
		const settings = createSettings(savedSettings, window.main.writeSettings);

		return {
			main: window.main,
			mainEvents,
			settings,
			sound: createSound(settings),
			board: createBoard(settings),
			layout: createLayoutState(),
			navigation: createNavigationState(restoreNavigation(VIEWS, window.location.hash)),
			search: createWorkerSearch(),
		};
	}, [savedSettings]);

	return (
		<Layout context={context}>
			<Pages context={context} />
		</Layout>
	);
};
