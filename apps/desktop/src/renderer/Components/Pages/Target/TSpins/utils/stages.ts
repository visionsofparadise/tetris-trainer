import type { TargetStage } from "../../utils/targetDrill";

export const T_SPIN_STAGES: ReadonlyArray<TargetStage> = [
	{
		id: "mixed",
		title: "Mixed",
		goal: "Score the spin each board offers. 20 in a row passes.",
		onMistake: "pause",
		families: ["tss", "tsd", "mini", "tst"],
		streak: 20,
	},
];
