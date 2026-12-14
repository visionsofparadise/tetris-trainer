import { LabelRow } from "../../UI/LabelRow";
import { OrderGlyphs } from "./OrderGlyphs";
import { CATEGORY_SHORT_LABELS } from "./utils/orderOptions";
import type { Category } from "./utils/orders";
import type { Piece } from "@tetris-trainer/game";
import type { FC } from "react";

interface OrderLabelProps {
	readonly category: Category;
	readonly order: ReadonlyArray<Piece>;
}

export const OrderLabel: FC<OrderLabelProps> = ({ category, order }) => (
	<LabelRow
		label={`Order · ${CATEGORY_SHORT_LABELS[category]}`}
		detail={<OrderGlyphs order={order} />}
		tone={category === "impossible" ? "pink" : "lime"}
	/>
);
