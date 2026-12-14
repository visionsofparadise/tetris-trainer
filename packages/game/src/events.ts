import type { KeyPress } from "./inputs";
import type { Block, Piece, Placement } from "./pieces";
import type { GameKey, InputType } from "./script";
import type { Mino, SpinType } from "@haelp/teto/engine";

export interface Garbage {
	readonly column: number;
	readonly amount: number;
}

export interface Hold {
	readonly hold: Piece;
}

export interface GarbageRemoval {
	readonly removeGarbage: number;
}

export interface Dig {
	readonly dig: number;
}

export interface Rows {
	readonly rows: ReadonlyArray<string>;
}

export type GameEvent = Placement | Hold | Garbage | GarbageRemoval | Dig | Rows;

export interface SpawnEvent {
	readonly mino: Mino;
	readonly fromHold: boolean;
}

export interface PlaceEvent {
	readonly placement: Placement;
	readonly cells: ReadonlyArray<Block>;
	readonly lines: number;
	readonly spin: SpinType;
	readonly combo: number;
	readonly b2b: number;
	readonly attack: number;
	readonly isPerfectClear: boolean;
	readonly inputs: ReadonlyArray<KeyPress>;
}

export interface InputEvent {
	readonly type: InputType;
	readonly key: GameKey;
	readonly source: "user" | "script";
}

// eslint-disable-next-line @typescript-eslint/consistent-type-definitions -- mitt requires a type alias, which carries an implicit index signature.
export type GameNotifications = {
	spawn: SpawnEvent;
	hold: Hold;
	place: PlaceEvent;
	input: InputEvent;
	topout: undefined;
	load: undefined;
	restore: undefined;
};
