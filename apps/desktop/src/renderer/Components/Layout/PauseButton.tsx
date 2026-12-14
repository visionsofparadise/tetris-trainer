import { scope } from "opshot/react";
import { PauseIcon, PlayIcon } from "../UI/Icons";
import type { AppContext } from "../../models/AppContext";

interface PauseButtonProps {
	readonly context: AppContext;
}

export const PauseButton = scope<PauseButtonProps>(({ context }) => {
	const { board } = context;
	const { isPaused } = board;
	const label = isPaused ? "Resume" : "Pause";

	return (
		<button
			type="button"
			className="no-drag icon-button"
			aria-label={label}
			title={label}
			aria-pressed={isPaused}
			onClick={board.toggle}
		>
			{isPaused ? <PlayIcon /> : <PauseIcon />}
		</button>
	);
});
