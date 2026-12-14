import { scope } from "opshot/react";
import { cn } from "../../utils/cn";
import { NEXT_COUNT } from "../../utils/gameLayout";
import { LabelRow } from "../UI/LabelRow";
import { StatRow } from "../UI/StatRow";
import { PieceIcon } from "./Pieces/Icon";
import type { GameReadout } from "./hooks/useGameReadout";

const pad = (value: number): string => String(value).padStart(2, "0");

interface NextColumnProps {
	readonly readout: GameReadout;
	readonly isNextShown: boolean;
}

export const NextColumn = scope<NextColumnProps>(({ readout, isNextShown }) => {
	const { next, height, holes } = readout;

	return (
		<div className="relative flex h-(--well-height) w-(--side-width) shrink-0 flex-col justify-between gap-2.5">
			<LabelRow label="Next" className="absolute inset-x-0 bottom-full mb-2.5 justify-end" />
			<ol className="bg-panel py-1.5 text-(length:--preview-cell)" aria-label="Next pieces" data-anchor="next">
				{Array.from({ length: NEXT_COUNT }, (_, index) => {
					const mino = isNextShown ? next[index] : undefined;

					return (
						<li
							key={index}
							className={cn("flex h-(--next-slot) items-center justify-center", index > 0 && "opacity-75")}
						>
							{mino !== undefined && <PieceIcon mino={mino} />}
						</li>
					);
				})}
			</ol>
			<section className="flex flex-col gap-3" aria-label="Board">
				<LabelRow label="Board" />
				<dl className="flex flex-col gap-2.5">
					<StatRow label="Height" value={pad(height)} />
					<StatRow label="Holes" value={pad(holes)} />
				</dl>
			</section>
		</div>
	);
});
