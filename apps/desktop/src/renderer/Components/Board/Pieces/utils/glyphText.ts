import { isValidElement, type ReactNode } from "react";
import { PieceGlyph } from "../Glyph";
import { IGlyph, JGlyph, LGlyph, OGlyph, SGlyph, TGlyph, ZGlyph } from "../Glyphs";
import type { Mino } from "@tetris-trainer/game";

const LETTERS = new Map<unknown, string>([
	[IGlyph, "I"],
	[JGlyph, "J"],
	[LGlyph, "L"],
	[OGlyph, "O"],
	[SGlyph, "S"],
	[TGlyph, "T"],
	[ZGlyph, "Z"],
]);

interface TextProps {
	readonly mino?: Mino;
	readonly children?: ReactNode;
}

export const glyphText = (node: ReactNode): string => {
	if (typeof node === "string" || typeof node === "number" || typeof node === "bigint") return String(node);

	if (node === null || node === undefined || typeof node === "boolean") return "";

	if (isValidElement<TextProps>(node)) {
		if (node.type === PieceGlyph && node.props.mino !== undefined) return node.props.mino.toUpperCase();

		return LETTERS.get(node.type) ?? glyphText(node.props.children);
	}

	return Symbol.iterator in node ? [...node].map(glyphText).join("") : "";
};
