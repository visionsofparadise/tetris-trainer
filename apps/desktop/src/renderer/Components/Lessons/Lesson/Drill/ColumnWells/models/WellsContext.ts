import type { SearchClient } from "../../../../../../models/SearchClient";
import type { Player } from "../../models/Player";

export interface WellsContext {
	readonly player: Player;
	readonly search: SearchClient;
}
