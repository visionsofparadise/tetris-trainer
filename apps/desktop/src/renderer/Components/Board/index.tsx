import { scope } from "opshot/react";
import { useState } from "react";
import { keyLabel } from "../../utils/keyLabel";
import { HoldColumn } from "./HoldColumn";
import { useBoardKeys } from "./hooks/useBoardKeys";
import { useGameInput } from "./hooks/useGameInput";
import { useGameReadout } from "./hooks/useGameReadout";
import { useLastClear } from "./hooks/useLastClear";
import { usePlaceSounds } from "./hooks/usePlaceSounds";
import { InputRow } from "./InputRow";
import { NextColumn } from "./NextColumn";
import { BoardNotes } from "./Notes";
import { PausedCard } from "./PausedCard";
import { SuccessFlash } from "./SuccessFlash";
import { BoardWell } from "./Well";
import type { AppContext } from "../../models/AppContext";
import type { ReactNode } from "react";

interface BoardProps {
	readonly children?: ReactNode;
	readonly context: AppContext;
}

export const Board = scope<BoardProps>(({ children, context }) => {
	const { board, settings, sound } = context;
	const { game, control, display, showNext, marks, overlays, notes, isPaused, flashes } = board;
	const { config } = settings;
	const readout = useGameReadout(game);
	const clear = useLastClear(game);
	const pressed = useGameInput(game);
	const [shownFlashes] = useState(flashes);
	const active = isPaused ? "none" : control;

	usePlaceSounds(game, sound);
	useBoardKeys(context);

	return (
		<section className="flex flex-col items-center gap-[18px]" aria-label="Play area">
			<div className="flex items-start gap-[22px]">
				<HoldColumn readout={readout} clear={clear} holdKey={keyLabel(config.controls.custom.hold[0])} />
				<BoardWell
					game={game}
					control={active}
					marks={marks}
					overlays={overlays}
					display={display}
					isPaused={isPaused}
				>
					{notes.length > 0 && <BoardNotes notes={notes} />}
					{flashes > shownFlashes && <SuccessFlash key={flashes} />}
					{children}
					{isPaused && <PausedCard />}
				</BoardWell>
				<NextColumn readout={readout} isNextShown={display === "play" && showNext} />
			</div>
			<InputRow control={active} pressed={pressed} config={config} />
		</section>
	);
});
