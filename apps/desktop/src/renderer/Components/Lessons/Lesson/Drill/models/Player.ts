import type { Handling } from "@tetris-trainer/game";

export interface Player {
	readonly handling: Handling;
	readonly allow180: boolean;
}
