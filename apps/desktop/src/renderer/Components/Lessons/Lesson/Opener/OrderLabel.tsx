import { LabelRow } from "../../../UI/LabelRow";
import { OrderGlyphs } from "./OrderGlyphs";
import { CATEGORY_SHORT_LABELS } from "./utils/orderOptions";
import type { Category } from "./utils/orders";
import type { Piece } from "@tetris-trainer/game";

interface OrderLabelProps {
	readonly category: Category;
	readonly order: ReadonlyArray<Piece>;
}

export function OrderLabel({ category, order }: OrderLabelProps) {
	return (
		<LabelRow
			label={`Order · ${CATEGORY_SHORT_LABELS[category]}`}
			detail={<OrderGlyphs order={order} />}
			tone={category === "impossible" ? "pink" : "lime"}
		/>
	);
}
