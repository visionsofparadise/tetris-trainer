import { useMemo } from "react";
import { PieceText } from "../../../Play/Board/Pieces/PieceText";
import { useResuming } from "../hooks/useResuming";
import { StagePicker } from "../StagePicker";
import { PracticeProgress } from "./PracticeProgress";
import { stageOptions } from "./utils/stageOptions";
import type { PracticeControls } from "./hooks/usePracticeControls";

export interface PanelStage<T> {
	readonly id: T;
	readonly title: string;
	readonly goal: string;
}

interface StagePanelProps<T extends string> {
	readonly stages: ReadonlyArray<PanelStage<T>>;
	readonly stage: PanelStage<T>;
	readonly label: string;
	readonly value: string;
	readonly isPassed: boolean;
	readonly controls: PracticeControls;
	readonly onStage: (id: T) => void;
}

export function StagePanel<T extends string>({
	stages,
	stage,
	label,
	value,
	isPassed,
	controls,
	onStage,
}: StagePanelProps<T>) {
	const { pause, isMistake } = controls;
	const handleStage = useResuming(pause, onStage);
	const options = useMemo(() => stageOptions(stages), [stages]);

	return (
		<>
			<StagePicker options={options} value={stage.id} goal={stage.goal} onChange={handleStage} />
			<PracticeProgress label={<PieceText text={label} />} value={value} isMistake={isMistake} isPassed={isPassed} />
		</>
	);
}
