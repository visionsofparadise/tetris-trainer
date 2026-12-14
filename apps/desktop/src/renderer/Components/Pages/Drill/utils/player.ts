import type { Player } from "../models/Player";
import type { TetrioConfig } from "@tetris-trainer/game";

export const playerOf = ({ handling, controls }: TetrioConfig): Player => ({
	handling: { ...handling },
	allow180: controls.custom.rotate180.length > 0,
});
