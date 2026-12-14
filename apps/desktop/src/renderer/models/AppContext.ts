import type { Board } from "./Board";
import type { LayoutState } from "./LayoutState";
import type { Main } from "./Main";
import type { MainEvents } from "./MainEvents";
import type { NavigationState } from "./NavigationState";
import type { SearchClient } from "./SearchClient";
import type { Settings } from "./Settings";
import type { Sound } from "./Sound";

export interface AppContext {
	readonly main: Main;
	readonly mainEvents: MainEvents;
	readonly settings: Settings;
	readonly sound: Sound;
	readonly board: Board;
	readonly layout: LayoutState;
	readonly navigation: NavigationState;
	readonly search: SearchClient;
}
