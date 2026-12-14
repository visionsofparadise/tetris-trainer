import { PieceGlyph } from "../../Board/Pieces/Glyph";
import { FINESSE_PIECES } from "./utils/targets";
import type { Piece } from "@tetris-trainer/game";
import type { FC } from "react";

interface PieceTogglesProps {
	readonly pieces: ReadonlyArray<Piece>;
	readonly onToggle: (mino: Piece) => void;
}

export const PieceToggles: FC<PieceTogglesProps> = ({ pieces, onToggle }) => (
	<div className="flex items-center justify-between gap-3">
		<span className="caption">Pieces</span>
		<div className="flex gap-0.5" role="group" aria-label="Pieces">
			{FINESSE_PIECES.map((mino) => (
				<button
					key={mino}
					type="button"
					className="flex h-7 cursor-pointer items-center bg-raised px-1.5 text-[18px] opacity-35 grayscale transition hover:bg-[#4a4c55] aria-pressed:opacity-100 aria-pressed:grayscale-0"
					aria-pressed={pieces.includes(mino)}
					onClick={() => onToggle(mino)}
				>
					<PieceGlyph mino={mino} />
				</button>
			))}
		</div>
	</div>
);
