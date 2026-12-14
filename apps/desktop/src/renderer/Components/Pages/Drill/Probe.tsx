import type { DrillOwner } from "./utils/drillSession";
import type { FC } from "react";

interface DrillProbeProps {
	readonly owner: DrillOwner;
	readonly children: string;
}

export const DrillProbe: FC<DrillProbeProps> = ({ owner, children }) => (
	<output data-drill data-owner={owner} hidden>
		{children}
	</output>
);
