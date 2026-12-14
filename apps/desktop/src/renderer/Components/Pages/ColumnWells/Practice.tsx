import { identify } from "opshot";
import { scope } from "opshot/react";
import { useCallback, useMemo } from "react";
import { useDrillPractice } from "../Drill/hooks/useDrillPractice";
import { DrillPractice } from "../Drill/Practice";
import { StagePanel } from "../Drill/StagePanel";
import { playerOf } from "../Drill/utils/player";
import { randomSeed } from "../Drill/utils/randomSeed";
import { describeWells } from "./utils/describe";
import { devBoardNamed, devDeal, devDescribe, devStart } from "./utils/devBoards";
import { wellOverlays } from "./utils/overlays";
import { wellsProgress } from "./utils/progress";
import { wellStage, type WellStage, type WellStageId } from "./utils/stages";
import { dealWells, startWells, wellsCallbacks, wellsPolicy, type WellsState } from "./utils/wellsDrill";
import type { AppContext } from "../../../models/AppContext";
import type { BoardMark } from "../../../models/Board";
import type { Player } from "../Drill/models/Player";

const DEV_BOARD = import.meta.env.DEV ? devBoardNamed(new URLSearchParams(window.location.search).get("board")) : null;

const startStage = DEV_BOARD ? devStart(DEV_BOARD) : startWells;

const dealRound = DEV_BOARD ? devDeal(DEV_BOARD) : dealWells;

const describeState: (state: WellsState, player: Player) => string = DEV_BOARD ? devDescribe(DEV_BOARD) : describeWells;

const POLICY = wellsPolicy(startStage);

const LABELS = { next: "Next run", resume: "Continue" };

const MODE = { isRestart: true, resumes: true };

const NO_MARKS: ReadonlyArray<BoardMark> = [];

interface WellsPracticeProps {
	readonly stages: ReadonlyArray<WellStage>;
	readonly context: AppContext;
}

export const WellsPractice = scope<WellsPracticeProps>(({ stages, context }) => {
	const { settings, search } = context;
	const settingsId = identify(settings);
	const [first] = stages;

	const callbacks = useCallback(
		() => wellsCallbacks({ player: playerOf(settings.config), search }, dealRound),
		[settingsId, search],
	);
	const startFirst = useCallback(() => startStage(first ?? wellStage("nine-zero"), randomSeed()), [first]);
	const practice = useDrillPractice(startFirst, callbacks, POLICY, context);
	const { session, onStart } = practice;
	const { state, board, passed, status } = session;
	const { stage } = state;

	const handleStage = useCallback((id: WellStageId) => onStart(startStage(wellStage(id), randomSeed())), [onStart]);

	const overlays = useMemo(() => wellOverlays(stage, board), [stage, board]);

	return (
		<DrillPractice
			practice={practice}
			mode={MODE}
			labels={LABELS}
			marks={NO_MARKS}
			overlays={overlays}
			showNext
			probe={import.meta.env.DEV ? describeState(state, playerOf(settings.config)) : null}
			context={context}
		>
			<StagePanel
				stages={stages}
				stage={stage}
				progress={wellsProgress(state)}
				isPassed={passed.includes(stage.id)}
				isMistake={status === "mistake"}
				onStage={handleStage}
				context={context}
			/>
		</DrillPractice>
	);
});
