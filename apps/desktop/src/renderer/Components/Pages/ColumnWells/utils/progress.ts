import type { WellsState } from "./wellsDrill";

export const wellsProgress = ({ stage, lines }: WellsState): { readonly label: string; readonly value: string } => ({
	label: "Lines",
	value: `${Math.min(lines, stage.lines)} / ${stage.lines}`,
});
