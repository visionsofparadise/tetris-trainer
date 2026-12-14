import { PieceGlyph } from "../../Board/Pieces/Glyph";
import type { Piece } from "@tetris-trainer/game";
import type { FC } from "react";

interface OrderGlyphsProps {
	readonly order: ReadonlyArray<Piece>;
}

export const OrderGlyphs: FC<OrderGlyphsProps> = ({ order }) => (
	<span className="inline-flex items-center gap-1 text-[18px]">
		{order.map((piece, index) => (
			<PieceGlyph key={index} mino={piece} />
		))}
	</span>
);
