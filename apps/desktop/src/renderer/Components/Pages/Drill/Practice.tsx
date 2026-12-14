import { scope } from "opshot/react";
import { useLayout } from "../hooks/useLayout";
import { usePracticeBoard } from "./hooks/usePracticeBoard";
import { usePracticeControls } from "./hooks/usePracticeControls";
import { MistakeControls } from "./MistakeControls";
import { DrillProbe } from "./Probe";
import type { PracticeHandle } from "./hooks/useDrillPractice";
import type { PracticeMode } from "./models/PracticeMode";
import type { PracticeLabels } from "./utils/practiceWords";
import type { AppContext } from "../../../models/AppContext";
import type { BoardMark, BoardOverlay } from "../../../models/Board";
import type { ReactNode } from "react";

interface DrillPracticeProps<S> {
	readonly practice: PracticeHandle<S>;
	readonly mode: PracticeMode;
	readonly labels: PracticeLabels;
	readonly marks: ReadonlyArray<BoardMark>;
	readonly overlays?: ReadonlyArray<BoardOverlay>;
	readonly showNext: boolean;
	readonly probe: string | null;
	readonly children: ReactNode;
	readonly context: AppContext;
}

const DrillPracticeView = <S,>({
	practice,
	mode,
	labels,
	marks,
	overlays,
	showNext,
	probe,
	children,
	context,
}: DrillPracticeProps<S>) => {
	const { session } = practice;
	const controls = usePracticeControls(practice, mode, labels, context);

	usePracticeBoard(session, { marks, overlays, showNext }, context);

	useLayout({ hints: controls.hints }, context);

	return (
		<>
			{children}
			{probe !== null && <DrillProbe owner={session.owner}>{probe}</DrillProbe>}
			<MistakeControls controls={controls} />
		</>
	);
};

export const DrillPractice = scope(DrillPracticeView) as typeof DrillPracticeView;
