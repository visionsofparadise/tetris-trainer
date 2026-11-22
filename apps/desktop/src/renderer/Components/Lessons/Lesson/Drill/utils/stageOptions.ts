import type { SegmentedOption } from "../../Segmented";

export interface TitledStage<T> {
	readonly id: T;
	readonly title: string;
}

export const stageOptions = <T extends string>(
	stages: ReadonlyArray<TitledStage<T>>,
): ReadonlyArray<SegmentedOption<T>> => stages.map(({ id, title }) => ({ value: id, label: title }));
