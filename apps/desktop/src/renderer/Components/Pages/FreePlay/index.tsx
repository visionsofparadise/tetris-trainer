import { scope } from "opshot/react";
import { useCallback, useEffect, useMemo, useState } from "react";
import { ReplayIcon } from "../../UI/Icons";
import { useBoardView } from "../hooks/useBoardView";
import { useCue } from "../hooks/useCue";
import { useLayout } from "../hooks/useLayout";
import { useRetryKey } from "../hooks/useRetryKey";
import { retryHints } from "../utils/retryHints";
import { GameOver } from "./GameOver";
import { LessonList } from "./LessonList";
import { SettingsPanel } from "./SettingsPanel";
import { FREE_PLAY_CRUMBS, SETTINGS_CRUMBS } from "./utils/crumbs";
import type { AppContext } from "../../../models/AppContext";

interface FreePlayProps {
	readonly context: AppContext;
}

export const FreePlay = scope<FreePlayProps>(({ context }) => {
	const { board, settings, sound, navigation } = context;
	const { view } = navigation;
	const [isOver, setIsOver] = useState(false);

	const handleRestart = useCallback(() => {
		board.reset();
		setIsOver(false);
	}, [board]);

	useEffect(() => {
		board.reset();

		return board.game.on("topout", () => setIsOver(true));
	}, [board]);

	useBoardView({ control: isOver ? "none" : "user" }, context);
	useRetryKey(handleRestart, context);
	useCue(sound, "failure", isOver);

	const hints = useMemo(() => retryHints(settings.config, "restart"), [settings.config]);
	const actions = useMemo(
		() => (
			<button type="button" className="no-drag icon-button" aria-label="Restart" onClick={handleRestart}>
				<ReplayIcon />
			</button>
		),
		[handleRestart],
	);
	const card = useMemo(() => isOver && <GameOver onRestart={handleRestart} />, [isOver, handleRestart]);

	useLayout({ crumbs: view === "settings" ? SETTINGS_CRUMBS : FREE_PLAY_CRUMBS, hints, actions, card }, context);

	return view === "settings" ? (
		<SettingsPanel onLoad={handleRestart} context={context} />
	) : (
		<LessonList context={context} />
	);
});
