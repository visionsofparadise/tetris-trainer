import { scope } from "opshot/react";
import { useEffect, useLayoutEffect, useState } from "react";
import { DEMO_HANDLING } from "../../../utils/demoHandling";
import { useBoardView } from "../hooks/useBoardView";
import { loadDemo } from "./utils/loadDemo";
import type { AppContext } from "../../../models/AppContext";
import type { BoardMark, BoardNote } from "../../../models/Board";
import type { GameStart, ScriptStep } from "@tetris-trainer/game";

const READ_MS = 1400;

export interface Demo {
	readonly setup: GameStart;
	readonly steps: ReadonlyArray<ScriptStep>;
	readonly marks: ReadonlyArray<BoardMark>;
}

interface RouteDemoProps {
	readonly demos: ReadonlyArray<Demo>;
	readonly notes: ReadonlyArray<BoardNote>;
	readonly context: AppContext;
}

export const RouteDemo = scope<RouteDemoProps>(({ demos, notes, context }) => {
	const { board } = context;
	const { game, isPaused } = board;
	const [round, setRound] = useState(0);
	const [placed, setPlaced] = useState<number | null>(null);
	const demo = demos[round % demos.length];
	const isPlaced = placed === round;

	useLayoutEffect(() => {
		board.reset();
		game.setHandling(DEMO_HANDLING);
	}, [board, game]);

	useLayoutEffect(() => {
		if (!demo) return;

		loadDemo(game, demo);

		return game.on("place", () => {
			game.pause();
			setPlaced(round);
		});
	}, [game, demo, round]);

	useEffect(() => {
		if (!isPlaced || isPaused) return;

		const timeout = setTimeout(() => setRound(round + 1), READ_MS);

		return () => clearTimeout(timeout);
	}, [isPlaced, isPaused, round]);

	useBoardView(
		{ control: "demo", marks: demo?.marks, display: isPlaced ? "board" : "play", showNext: false, notes },
		context,
	);

	return null;
});
