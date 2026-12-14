import { PieceIcon } from "./Icon";
import type { Mino } from "@tetris-trainer/game";
import type { FC } from "react";

interface PieceGlyphProps {
	readonly mino: Mino;
}

export const PieceGlyph: FC<PieceGlyphProps> = ({ mino }) => (
	<span
		role="img"
		aria-label={mino.toUpperCase()}
		className="mx-[0.12em] inline-block align-[-0.12em] text-[0.4em] leading-none"
	>
		<PieceIcon mino={mino} />
	</span>
);
