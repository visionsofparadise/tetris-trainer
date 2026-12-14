import { cn } from "../../../utils/cn";
import { ListRow } from "./ListRow";
import type { FC, ReactNode } from "react";

interface NarrationListProps {
	readonly lines: ReadonlyArray<ReactNode>;
	readonly current?: number;
	readonly className?: string;
}

export const NarrationList: FC<NarrationListProps> = ({ lines, current, className }) => (
	<ol className={cn("-mr-2 flex min-h-28 flex-1 flex-col gap-3 overflow-y-auto pr-2", className)}>
		{lines.map((line, index) => (
			<ListRow
				key={index}
				number={index + 1}
				detail={line}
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
