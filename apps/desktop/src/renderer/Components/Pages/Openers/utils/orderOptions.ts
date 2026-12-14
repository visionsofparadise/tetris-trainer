import type { Category, OrderFilter } from "./orders";
import type { SegmentedOption } from "../../UI/Segmented";

export const ORDER_OPTIONS: ReadonlyArray<SegmentedOption<OrderFilter>> = [
	{ value: "no-hold", label: "No hold" },
	{ value: "with-hold", label: "With hold" },
	{ value: "mixed", label: "With impossible" },
];

export const CATEGORY_SHORT_LABELS: Record<Category, string> = {
	"no-hold": "No hold",
	hold: "Needs hold",
	impossible: "Impossible",
};

export const ORDER_GOALS: Record<OrderFilter, string> = {
	"no-hold": "Every order can be built by placing each piece as it comes.",
	"with-hold": "Orders that need no hold, and orders that need hold somewhere.",
	mixed: "Some orders can't be built. Press Impossible before your first piece when you spot one.",
};

export const FINISH_GOALS: Record<OrderFilter, string> = {
	...ORDER_GOALS,
	mixed: "Some orders can't be built, and some next bags can't fill the gap. Press Impossible when you spot one.",
};
