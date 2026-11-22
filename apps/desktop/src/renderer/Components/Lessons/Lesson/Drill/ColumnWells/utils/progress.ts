import type { WellsState } from "./wellsDrill";

export const wellsProgress = ({
	stage,
	lines,
	converted,
}: WellsState): { readonly label: string; readonly value: string } =>
	stage.lines === null
		? { label: "Boards converted", value: String(converted) }
		: { label: "Lines", value: `${Math.min(lines, stage.lines)} / ${stage.lines}` };
