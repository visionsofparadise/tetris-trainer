import { scope } from "opshot/react";
import { useCallback, useMemo } from "react";
import { useDrillPractice, type DrillPractice } from "../hooks/useDrillPractice";
import { PracticeFrame } from "../PracticeFrame";
import { playerOf } from "../utils/player";
import { randomSeed } from "../utils/randomSeed";
import { describeWells } from "./utils/describe";
import { devBoardNamed, devDeal, devDescribe, devStart } from "./utils/devBoards";
import { wellOverlays } from "./utils/overlays";
import { wellsProgress } from "./utils/progress";
import { WELL_STAGES, wellStage, type WellStageId } from "./utils/stages";
import { dealWells, startWells, wellsCallbacks, wellsPolicy, type WellsState } from "./utils/wellsDrill";
import type { LessonScreenProps } from "../../../../../models/Lesson";
import type { BoardMark } from "../../../../Play/Board";
import type { Player } from "../models/Player";

const DEV_BOARD = import.meta.env.DEV ? devBoardNamed(new URLSearchParams(window.location.search).get("board")) : null;

const startStage = DEV_BOARD ? devStart(DEV_BOARD) : startWells;

const dealRound = DEV_BOARD ? devDeal(DEV_BOARD) : dealWells;

const describeState: (state: WellsState, player: Player) => string = DEV_BOARD ? devDescribe(DEV_BOARD) : describeWells;

const POLICY = wellsPolicy(startStage);

const LABELS = { next: "Next run", resume: "Continue" };

const NO_MARKS: ReadonlyArray<BoardMark> = [];

const startFirst = (): WellsState => startStage(wellStage("nine-zero"), randomSeed());

interface PracticeViewProps extends LessonScreenProps {
	readonly practice: DrillPractice<WellsState>;
	readonly onStage: (id: WellStageId) => void;
}

const PracticeView = scope<PracticeViewProps>(({ practice, onStage, ...screen }) => {
	const { state, board } = practice.session;
	const { stage } = state;

	const overlays = useMemo(() => wellOverlays(stage, board), [stage, board]);

	return (
		<PracticeFrame
			practice={practice}
			isRestart={stage.onMistake === "restart"}
			resumes={true}
			labels={LABELS}
			stages={WELL_STAGES}
			stage={stage.id}
			goal={stage.goal}
			onStage={onStage}
			progress={wellsProgress(state)}
			probe={import.meta.env.DEV ? describeState(state, playerOf(screen.context.settings.config)) : null}
			marks={NO_MARKS}
			overlays={overlays}
			showNext={true}
			{...screen}
		/>
	);
});

export function Practice(screen: LessonScreenProps) {
	const { settings, search } = screen.context;

	const callbacks = useCallback(
		() => wellsCallbacks({ player: playerOf(settings.config), search }, dealRound),
		[settings, search],
	);
	const practice = useDrillPractice(startFirst, callbacks, POLICY);
	const { onStart } = practice;

	const handleStage = useCallback((id: WellStageId) => onStart(startStage(wellStage(id), randomSeed())), [onStart]);

	return <PracticeView practice={practice} onStage={handleStage} {...screen} />;
}
