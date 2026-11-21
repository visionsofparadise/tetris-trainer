import type { Category, OrderFilter } from "../Components/Lessons/Lesson/Opener/utils/orders";
import type { SegmentedOption } from "../Components/Lessons/Lesson/Segmented";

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
