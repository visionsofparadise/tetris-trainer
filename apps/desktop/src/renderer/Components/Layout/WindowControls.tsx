import { CloseIcon, MaximiseIcon, MinimiseIcon, RestoreIcon } from "../UI/Icons";
import { useIsMaximized } from "./hooks/useIsMaximized";
import type { AppContext } from "../../models/AppContext";
import type { FC } from "react";

interface WindowControlsProps {
	readonly context: AppContext;
}

export const WindowControls: FC<WindowControlsProps> = ({ context }) => {
	const { main } = context;
	const isMaximized = useIsMaximized(context);

	return (
		<div className="no-drag ml-4 flex border-l border-white/15 pl-4">
			<button
				type="button"
				className="window-button"
				aria-label="Minimise"
				onClick={() => void main.minimizeWindow()}
			>
				<MinimiseIcon />
			</button>
			<button
				type="button"
				className="window-button"
				aria-label={isMaximized ? "Restore" : "Maximise"}
				onClick={() => void main.toggleMaximizeWindow()}
			>
				{isMaximized ? <RestoreIcon /> : <MaximiseIcon />}
			</button>
			<button
				type="button"
				className="window-button window-button-close"
				aria-label="Close"
				onClick={() => void main.closeWindow()}
			>
				<CloseIcon />
			</button>
		</div>
	);
};
