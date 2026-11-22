import { Segmented, type SegmentedOption } from "./Segmented";
import type { ReactNode } from "react";

interface StagePickerProps<T> {
	readonly options: ReadonlyArray<SegmentedOption<T>>;
	readonly value: T;
	readonly goal: string;
	readonly onChange: (value: T) => void;
	readonly children?: ReactNode;
}

export function StagePicker<T extends string | number>({
	options,
	value,
	goal,
	onChange,
	children,
}: StagePickerProps<T>) {
	return (
		<div className="flex flex-col gap-4">
			<Segmented label="Stage" options={options} value={value} onChange={onChange} />
			<p className="text-sm leading-snug text-muted">{goal}</p>
			{children}
		</div>
	);
}
