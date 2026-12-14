import { shortestRoutes } from "../../../../logic/routes";
import type { FinesseState } from "./finesseDrill";
import type { Player } from "../../Drill/models/Player";

export const describeFinesse = ({ pieces, target }: FinesseState, player: Player): string =>
	JSON.stringify({ pieces, target, keys: shortestRoutes(target, player)[0] ?? [] });
