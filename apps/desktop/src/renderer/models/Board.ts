import { DEFAULT_GRAVITY, Game, type Block } from "@tetris-trainer/game";
import { createMutableState, ignore } from "opshot";
import type { Settings } from "./Settings";
import type { Tone } from "./Tone";
import type { ReactNode } from "react";

export type Control = "user" | "demo" | "none";

export type GameDisplay = "play" | "board";

export interface BoardMark {
	readonly cells: ReadonlyArray<Block>;
	readonly tone: "target" | "mistake";
}

export type BoardOverlay =
	| { readonly kind: "tint"; readonly cells: ReadonlyArray<Block>; readonly tone: Tone }
	| { readonly kind: "rowLine"; readonly row: number; readonly tone: Tone; readonly label: string }
	| {
			readonly kind: "ghost";
			readonly cells: ReadonlyArray<Block>;
			readonly tone: Tone;
			readonly label: string | null;
	  };

export type NoteAnchor = "hold" | "next";

export interface NoteTarget {
	readonly at: ReadonlyArray<Block> | NoteAnchor;
	readonly tone: Tone;
}

export interface KeyRow {
	readonly label: string;
	readonly tone: Tone;
	readonly keys: ReadonlyArray<string>;
}

export interface BoardNote {
	readonly title?: ReactNode;
	readonly text?: ReactNode;
	readonly keys?: ReadonlyArray<KeyRow>;
	readonly tone: Tone;
	readonly targets: ReadonlyArray<NoteTarget>;
}

export interface BoardView {
	control: Control;
	display: GameDisplay;
	showNext: boolean;
	marks: ReadonlyArray<BoardMark>;
	overlays: ReadonlyArray<BoardOverlay>;
	notes: ReadonlyArray<BoardNote>;
	isPausable: boolean;
}

export interface Board extends BoardView {
	readonly game: Game;
	isPaused: boolean;
	flashes: number;
	show: (view: Partial<BoardView>) => void;
	pause: () => void;
	resume: () => void;
	toggle: () => void;
	flash: () => void;
	reset: () => void;
}

const DEFAULT_VIEW: BoardView = {
	control: "none",
	display: "play",
	showNext: true,
	marks: [],
	overlays: [],
	notes: [],
	isPausable: true,
};

export const createBoard = (settings: Settings): Board => {
	const game = new Game(settings.config.handling);

	const board: Board = createMutableState<Board>({
		game: ignore(game),
		...DEFAULT_VIEW,
		isPaused: false,
		flashes: 0,

		show: (view) => {
			const isPausable = view.isPausable ?? DEFAULT_VIEW.isPausable;

			board.control = view.control ?? DEFAULT_VIEW.control;
			board.display = view.display ?? DEFAULT_VIEW.display;
			board.showNext = view.showNext ?? DEFAULT_VIEW.showNext;
			board.marks = ignore(view.marks ?? DEFAULT_VIEW.marks);
			board.overlays = ignore(view.overlays ?? DEFAULT_VIEW.overlays);
			board.notes = ignore(view.notes ?? DEFAULT_VIEW.notes);
			board.isPausable = isPausable;

			if (!isPausable) board.isPaused = false;
		},

		pause: () => {
			if (board.isPausable) board.isPaused = true;
		},

		resume: () => {
			board.isPaused = false;
		},

		toggle: () => {
			if (board.isPaused) board.resume();
			else board.pause();
		},

		flash: () => {
			board.flashes++;
		},

		reset: () => {
			game.setHandling(settings.config.handling);
			game.setSpeed(1);
			game.setGravity(DEFAULT_GRAVITY);
			game.setUserInput(true);
			game.resume();
			game.load({ events: [], queue: { pieces: [], mode: "continue-bag" }, holdEnabled: true, validate: true });
			board.isPaused = false;
		},
	});

	return board;
};
