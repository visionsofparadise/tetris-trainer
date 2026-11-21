import { cn } from "../../../utils/cn";
import { PieceText } from "../../Play/Board/Pieces/PieceText";
import { ListRow } from "../ListRow";

interface NarrationListProps {
	readonly lines: ReadonlyArray<string>;
	readonly current?: number;
	readonly className?: string;
}

export function NarrationList({ lines, current, className }: NarrationListProps) {
	return (
		<ol className={cn("-mr-2 flex min-h-28 flex-1 flex-col gap-3 overflow-y-auto pr-2", className)}>
			{lines.map((line, index) => (
				<ListRow
					key={current === undefined ? index : `${index}-${line}`}
					number={index + 1}
					detail={<PieceText text={line} />}
					isCurrent={index === current}
					className={current !== undefined && index > current ? "opacity-70" : undefined}
					status={
						current === undefined
							? undefined
							: index < current
								? { text: "■", tone: "lime" }
								: index === current
									? { text: "▶", tone: "lime" }
									: { text: "□", tone: "muted" }
					}
				/>
			))}
		</ol>
	);
}
