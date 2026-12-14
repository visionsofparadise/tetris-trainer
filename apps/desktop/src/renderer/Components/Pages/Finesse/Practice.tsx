import { identify } from "opshot";
import { scope } from "opshot/react";
import { useCallback, useMemo } from "react";
import { LabelRow } from "../../UI/LabelRow";
import { useDrillPractice } from "../Drill/hooks/useDrillPractice";
import { DrillPractice } from "../Drill/Practice";
import { PracticeProgress } from "../Drill/PracticeProgress";
import { playerOf } from "../Drill/utils/player";
import { randomSeed } from "../Drill/utils/randomSeed";
import { useResuming } from "../hooks/useResuming";
import { PieceToggles } from "./PieceToggles";
import { describeFinesse } from "./utils/describe";
import { finesseCallbacks, FINESSE_POLICY, startFinesse, togglePiece, type FinesseState } from "./utils/finesseDrill";
import { FINESSE_PIECES, targetMarks } from "./utils/targets";
import type { AppContext } from "../../../models/AppContext";
import type { Piece } from "@tetris-trainer/game";

const GOAL = "Land each piece on its target with the fewest presses. Every clean piece adds to the combo.";

const LABELS = { next: "Next piece" };

const MODE = { isRestart: false, resumes: false };

const startAll = (): FinesseState => startFinesse(FINESSE_PIECES, randomSeed());

interface FinessePracticeProps {
	readonly context: AppContext;
}

export const FinessePractice = scope<FinessePracticeProps>(({ context }) => {
	const { settings } = context;
	const settingsId = identify(settings);

	const callbacks = useCallback(() => finesseCallbacks(playerOf(settings.config)), [settingsId]);
	const practice = useDrillPractice(startAll, callbacks, FINESSE_POLICY, context);
	const { session, onStart } = practice;
	const { state, status } = session;
	const { pieces, combo, best } = state;
	const isMistake = status === "mistake";
	const sessionId = identify(session);

	const handleToggle = useCallback(
		(mino: Piece) => {
			const pieces = togglePiece(session.state.pieces, mino);

			if (pieces !== session.state.pieces)
				onStart({ ...startFinesse(pieces, randomSeed()), combo: session.state.combo, best: session.state.best });
		},
		[sessionId, onStart],
	);
	const handleResumingToggle = useResuming(handleToggle, context);

	const marks = useMemo(() => targetMarks(state.target), [state.target]);

	return (
		<DrillPractice
			practice={practice}
			mode={MODE}
			labels={LABELS}
			marks={marks}
			showNext={false}
			probe={import.meta.env.DEV ? describeFinesse(state, playerOf(settings.config)) : null}
			context={context}
		>
			<div className="flex flex-col gap-4">
				<PieceToggles pieces={pieces} onToggle={handleResumingToggle} />
				<p className="text-sm leading-snug text-muted">{GOAL}</p>
			</div>
			<div className="flex flex-col gap-4">
				<PracticeProgress label="Combo" value={String(combo)} isMistake={isMistake} isPassed={false} />
				<LabelRow label="Best" detail={String(best)} />
			</div>
		</DrillPractice>
	);
});
