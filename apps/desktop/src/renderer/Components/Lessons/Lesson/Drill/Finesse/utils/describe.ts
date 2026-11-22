import { finesseRoutes } from "@tetris-trainer/game";
import type { FinesseState } from "./finesseDrill";
import type { Player } from "../../models/Player";

export const describeFinesse = ({ stage, target }: FinesseState, player: Player): string =>
	JSON.stringify({ stage, target, keys: finesseRoutes(target, player)[0] ?? [] });
