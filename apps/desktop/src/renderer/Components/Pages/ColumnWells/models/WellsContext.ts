import type { SearchClient } from "../../../../models/SearchClient";
import type { Player } from "../../Drill/models/Player";

export interface WellsContext {
	readonly player: Player;
	readonly search: SearchClient;
}
