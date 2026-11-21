import { keyLabel } from "../../../utils/keyLabel";
import { BoardWell } from "./BoardWell";
import { HoldColumn } from "./HoldColumn";
import { useGameInput } from "./hooks/useGameInput";
import { useGameReadout } from "./hooks/useGameReadout";
import { useLastClear } from "./hooks/useLastClear";
import { usePlaceSounds } from "./hooks/usePlaceSounds";
import { InputRow } from "./InputRow";
import { NextColumn } from "./NextColumn";
import { PausedCard } from "./PausedCard";
import type { PauseControl } from "../../../hooks/usePause";
import type { AppContext } from "../../../models/AppContext";
import type { Tone } from "../../../models/Tone";
import type { Block, Game, Mino } from "@tetris-trainer/game";
import type { ReactNode } from "react";

const NO_PIECES: ReadonlyArray<Mino> = [];

export type Control = "user" | "demo" | "none";

export type GameDisplay = "play" | "board";

type MarkTone = "target" | "mistake";

export interface BoardMark {
	readonly cells: ReadonlyArray<Block>;
	readonly tone: MarkTone;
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

export interface BoardProps {
	readonly game: Game;
	readonly control?: Control;
	readonly context: AppContext;
	readonly marks?: ReadonlyArray<BoardMark>;
	readonly overlays?: ReadonlyArray<BoardOverlay>;
	readonly display?: GameDisplay;
	readonly pause?: PauseControl;
	readonly showNext?: boolean;
	readonly onGameOver?: () => void;
	readonly children?: ReactNode;
}

export function Board({
	game,
	control = "none",
	context,
	marks,
	overlays,
	display = "play",
	pause,
	showNext = true,
	onGameOver,
	children,
}: BoardProps) {
	const { config } = context.settings;
	const readout = useGameReadout(game);
	const clear = useLastClear(game);
	const pressed = useGameInput(game);
	const active = pause?.isPaused ? "none" : control;

	usePlaceSounds(game, context.sound);

	return (
		<section className="flex flex-col items-center gap-[18px]" aria-label="Play area">
			<div className="flex items-start gap-[22px]">
				<HoldColumn
					readout={readout}
					clear={clear}
					holdKey={readout.isHoldEnabled ? keyLabel(config.controls.custom.hold[0]) : null}
				/>
				<BoardWell
					game={game}
					control={active}
					marks={marks}
					overlays={overlays}
					display={display}
					isPaused={pause?.isPaused}
					onGameOver={onGameOver}
				>
					{children}
					{pause?.isPaused && <PausedCard />}
				</BoardWell>
				<NextColumn
					next={display === "play" && showNext ? readout.next : NO_PIECES}
					height={readout.height}
					holes={readout.holes}
				/>
			</div>
			<InputRow control={active} pressed={pressed} config={config} />
		</section>
	);
}
