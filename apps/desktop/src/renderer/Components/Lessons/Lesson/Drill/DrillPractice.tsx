import { createMutableState } from "opshot";
import { scope } from "opshot/react";
import { useCallback, useEffect, useMemo, useState } from "react";
import { PAUSE_HINT, usePause } from "../../../../hooks/usePause";
import { keyLabel } from "../../../../utils/keyLabel";
import { retryHints } from "../../../../utils/retryHints";
import { PieceText } from "../../../Play/Board/Pieces/PieceText";
import { IconButton, PrimaryIconButton } from "../../../UI/IconButton";
import { ArrowIcon, CheckIcon, PreviousIcon, ReplayIcon } from "../../../UI/Icons";
import { LabelRow } from "../../../UI/LabelRow";
import { usePracticeInput } from "../hooks/usePracticeInput";
import { useResuming } from "../hooks/useResuming";
import { LessonBoard } from "../LessonBoard";
import { LessonShell } from "../LessonShell";
import { StagePicker } from "../StagePicker";
import { mistakeCardMarks } from "../utils/mistakeCard";
import { drillCallbacks, drillPolicy, firstState } from "./utils/drillAdapter";
import { drillNotes } from "./utils/drillNotes";
import { continueDrill, retryDrill } from "./utils/drillRecovery";
import {
	createDrillSession,
	dealDrill,
	hasResume,
	startDrill,
	stopDrill,
	type DrillCallbacks,
	type DrillSession,
} from "./utils/drillSession";
import { playerOf } from "./utils/player";
import { randomSeed } from "./utils/randomSeed";
import type { Drill, DrillStage } from "./models/Drill";
import type { AppContext } from "../../../../models/AppContext";
import type { Lesson, LessonScreenProps } from "../../../../models/Lesson";
import type { View } from "../../../../models/View";
import type { BoardOverlay } from "../../../Play/Board";
import type { SegmentedOption } from "../Segmented";

const NO_OVERLAYS: ReadonlyArray<BoardOverlay> = [];

interface PracticeViewProps<S, T extends DrillStage> {
	readonly session: DrillSession<S>;
	readonly drill: Drill<S, T>;
	readonly showNext: boolean;
	readonly onRetry: () => void;
	readonly onContinue: () => void;
	readonly onStage: (id: string) => void;
	readonly lesson: Lesson;
	readonly view: View;
	readonly onNavigate: (view: View) => void;
	readonly context: AppContext;
}

function PracticeView<S, T extends DrillStage>({
	session,
	drill,
	showNext,
	onRetry,
	onContinue,
	onStage,
	lesson,
	view,
	onNavigate,
	context,
}: PracticeViewProps<S, T>) {
	const { game, state, status, mistake, clears, passed, owner, board } = session;
	const { config } = context.settings;
	const stage = drill.stageOf(state);
	const isMistake = status === "mistake";
	const isRestart = stage.onMistake === "restart";
	const progress = drill.progress(state);
	const pause = usePause(context);

	const stageOptions = useMemo(
		(): ReadonlyArray<SegmentedOption<string>> => drill.stages.map(({ id, title }) => ({ value: id, label: title })),
		[drill],
	);

	const notes = useMemo(() => (mistake ? drillNotes(mistake, config) : null), [mistake, config]);
	const marks = useMemo(() => (mistake ? mistakeCardMarks(mistake) : drill.marks(state)), [mistake, drill, state]);
	const overlays = useMemo(
		() => (mistake ? (mistake.overlays ?? NO_OVERLAYS) : drill.overlays(state, board)),
		[mistake, drill, state, board],
	);

	const handleRetry = useResuming(pause, onRetry);
	const handleContinue = useResuming(pause, onContinue);
	const handleStage = useResuming(pause, onStage);

	usePracticeInput(
		{ game, isMistake, isPaused: pause.isPaused, clears, onRetry: handleRetry, onContinue: handleContinue },
		context,
	);

	const isRestartMistake = isMistake && isRestart;
	const retryLabel = isRestart ? "Restart the run" : isMistake ? "Retry the piece" : "Restart the piece";
	const resumes = isMistake && !isRestart && drill.onContinue === "resume" && hasResume(session);
	const continueLabel = resumes ? (drill.words.resume ?? drill.words.next) : drill.words.next;

	const hints = useMemo(() => {
		const { hardDrop } = config.controls.custom;
		const key = keyLabel(hardDrop[0]);
		const continueHint = resumes
			? `${key} to ${continueLabel.toLowerCase()}`
			: `${key} for the ${continueLabel.toLowerCase()}`;

		return [
			...(isMistake && !isRestart ? [continueHint] : []),
			...retryHints(config, retryLabel.toLowerCase(), isRestartMistake ? hardDrop.slice(0, 1) : []),
			PAUSE_HINT,
		];
	}, [isMistake, isRestart, isRestartMistake, config, retryLabel, resumes, continueLabel]);

	return (
		<LessonShell
			lesson={lesson}
			view={view}
			onNavigate={onNavigate}
			context={context}
			pause={pause}
			hints={hints}
			panel={
				<>
					<StagePicker options={stageOptions} value={stage.id} goal={stage.goal} onChange={handleStage} />
					<div className="flex flex-col gap-4">
						<LabelRow
							label={<PieceText text={progress.label} />}
							detail={progress.value}
							tone={isMistake ? "pink" : "lime"}
						/>
						{passed.includes(stage.id) && <LabelRow label="Stage passed" detail={<CheckIcon size={14} />} />}
					</div>
					{import.meta.env.DEV && (
						<output data-drill data-owner={owner} hidden>
							{drill.describe(state, playerOf(config))}
						</output>
					)}
					<div className="mt-auto flex justify-between gap-2">
						{isRestartMistake ? (
							<PrimaryIconButton label={retryLabel} className="ml-auto" onClick={handleRetry}>
								<ReplayIcon size={22} />
							</PrimaryIconButton>
						) : (
							<>
								<IconButton label={retryLabel} onClick={handleRetry}>
									{isMistake ? <PreviousIcon size={22} /> : <ReplayIcon size={22} />}
								</IconButton>
								{isMistake && (
									<PrimaryIconButton label={continueLabel} onClick={handleContinue}>
										<ArrowIcon size={22} />
									</PrimaryIconButton>
								)}
							</>
						)}
					</div>
				</>
			}
		>
			<LessonBoard
				game={game}
				control={isMistake ? "none" : owner}
				context={context}
				marks={marks}
				overlays={overlays}
				display={isMistake ? "board" : "play"}
				pause={pause}
				showNext={showNext}
				clears={clears}
				notes={notes}
			/>
		</LessonShell>
	);
}

const ScopedPracticeView = scope(PracticeView) as typeof PracticeView;

interface DrillPracticeProps<S, T extends DrillStage> extends LessonScreenProps {
	readonly drill: Drill<S, T>;
	readonly showNext: boolean;
}

export function DrillPractice<S, T extends DrillStage>({
	drill,
	showNext,
	lesson,
	view,
	onNavigate,
	context,
}: DrillPracticeProps<S, T>) {
	const { settings, search } = context;

	const callbacks = useCallback(
		(): DrillCallbacks<S> => drillCallbacks(drill, { player: playerOf(settings.config), search }),
		[drill, settings, search],
	);

	const policy = useMemo(() => drillPolicy(drill), [drill]);

	const [session] = useState(() => createMutableState<DrillSession<S>>(createDrillSession(firstState(drill))));

	useEffect(() => {
		dealDrill(session, callbacks(), "same");

		return () => stopDrill(session);
	}, [session, callbacks]);

	const handleRetry = useCallback(() => retryDrill(session, callbacks(), policy), [session, callbacks, policy]);

	const handleContinue = useCallback(() => {
		if (session.status === "mistake") continueDrill(session, callbacks(), policy);
	}, [session, callbacks, policy]);

	const handleStage = useCallback(
		(id: string) => {
			const stage = drill.stages.find((candidate) => candidate.id === id);

			if (stage) startDrill(session, callbacks(), drill.start(stage, randomSeed()));
		},
		[session, drill, callbacks],
	);

	return (
		<ScopedPracticeView
			session={session}
			drill={drill}
			showNext={showNext}
			onRetry={handleRetry}
			onContinue={handleContinue}
			onStage={handleStage}
			lesson={lesson}
			view={view}
			onNavigate={onNavigate}
			context={context}
		/>
	);
}
