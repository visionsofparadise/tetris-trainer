import { Segmented, type SegmentedOption } from "./Segmented";
import type { ReactNode } from "react";

interface StagePickerProps<T> {
	readonly options: ReadonlyArray<SegmentedOption<T>>;
	readonly value: T;
	readonly goal: ReactNode;
	readonly onChange: (value: T) => void;
	readonly children?: ReactNode;
}

export const StagePicker = <T extends string | number>({
	options,
	value,
	goal,
	onChange,
	children,
}: StagePickerProps<T>) => (
	<div className="flex flex-col gap-4">
		{options.length > 1 && <Segmented label="Stage" options={options} value={value} onChange={onChange} />}
		<p className="text-sm leading-snug text-muted">{goal}</p>
		{children}
	</div>
);
