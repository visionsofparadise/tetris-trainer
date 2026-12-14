import { useMemo, type ReactNode } from "react";
import { useResuming } from "../hooks/useResuming";
import { StagePicker } from "../UI/StagePicker";
import { PracticeProgress } from "./PracticeProgress";
import { stageOptions } from "./utils/stageOptions";
import type { AppContext } from "../../../models/AppContext";

interface PanelStage<T> {
	readonly id: T;
	readonly title: string;
	readonly goal: ReactNode;
}

interface StagePanelProps<T extends string> {
	readonly stages: ReadonlyArray<PanelStage<T>>;
	readonly stage: PanelStage<T>;
	readonly progress: { readonly label: ReactNode; readonly value: string };
	readonly isPassed: boolean;
	readonly isMistake: boolean;
	readonly onStage: (id: T) => void;
	readonly context: AppContext;
}

export const StagePanel = <T extends string>({
	stages,
	stage,
	progress: { label, value },
	isPassed,
	isMistake,
	onStage,
	context,
}: StagePanelProps<T>) => {
	const handleStage = useResuming(onStage, context);
	const options = useMemo(() => stageOptions(stages), [stages]);

	return (
		<>
			<StagePicker options={options} value={stage.id} goal={stage.goal} onChange={handleStage} />
			<PracticeProgress label={label} value={value} isMistake={isMistake} isPassed={isPassed} />
		</>
	);
};
