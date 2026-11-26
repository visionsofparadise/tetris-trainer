import { scope } from "opshot/react";
import { useCallback, useMemo } from "react";
import { DrillProbe } from "../DrillProbe";
import { useDrillPractice, type PracticeHandle } from "../hooks/useDrillPractice";
import { usePracticeControls } from "../hooks/usePracticeControls";
import { PracticeBoard } from "../PracticeBoard";
import { PracticeFrame } from "../PracticeFrame";
import { StagePanel } from "../StagePanel";
import { playerOf } from "../utils/player";
import { randomSeed } from "../utils/randomSeed";
import { describeWells } from "./utils/describe";
import { devBoardNamed, devDeal, devDescribe, devStart } from "./utils/devBoards";
import { wellOverlays } from "./utils/overlays";
import { wellsProgress } from "./utils/progress";
import { wellStage, type WellStage, type WellStageId } from "./utils/stages";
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

interface PracticeViewProps extends LessonScreenProps {
	readonly stages: ReadonlyArray<WellStage>;
	readonly practice: PracticeHandle<WellsState>;
	readonly onStage: (id: WellStageId) => void;
}

const PracticeView = scope<PracticeViewProps>(({ stages, practice, onStage, ...screen }) => {
	const { context } = screen;
	const { session } = practice;
	const { state, board, passed } = session;
	const { stage } = state;
	const { label, value } = wellsProgress(state);

	const overlays = useMemo(() => wellOverlays(stage, board), [stage, board]);
	const controls = usePracticeControls(
		practice,
		{ isRestart: stage.onMistake === "restart", resumes: true },
		LABELS,
		context,
	);

	return (
		<PracticeFrame
			controls={controls}
			panel={
				<>
					<StagePanel
						stages={stages}
						stage={stage}
						label={label}
						value={value}
						isPassed={passed.includes(stage.id)}
						controls={controls}
						onStage={onStage}
					/>
					{import.meta.env.DEV && (
						<DrillProbe owner={session.owner}>
							{describeState(state, playerOf(context.settings.config))}
						</DrillProbe>
					)}
				</>
			}
			{...screen}
		>
			<PracticeBoard
				session={session}
				marks={NO_MARKS}
				overlays={overlays}
				showNext={true}
				pause={controls.pause}
				context={context}
			/>
		</PracticeFrame>
	);
});

interface PracticeProps extends LessonScreenProps {
	readonly stages: ReadonlyArray<WellStage>;
}

export function Practice({ stages, ...screen }: PracticeProps) {
	const { settings, search } = screen.context;
	const [first] = stages;

	const callbacks = useCallback(
		() => wellsCallbacks({ player: playerOf(settings.config), search }, dealRound),
		[settings, search],
	);
	const startFirst = useCallback(() => startStage(first ?? wellStage("nine-zero"), randomSeed()), [first]);
	const practice = useDrillPractice(startFirst, callbacks, POLICY);
	const { onStart } = practice;

	const handleStage = useCallback((id: WellStageId) => onStart(startStage(wellStage(id), randomSeed())), [onStart]);

	return <PracticeView stages={stages} practice={practice} onStage={handleStage} {...screen} />;
}
