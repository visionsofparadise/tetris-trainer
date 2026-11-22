import type { DrillOwner } from "./utils/drillSession";

interface DrillProbeProps {
	readonly owner: DrillOwner;
	readonly children: string;
}

export function DrillProbe({ owner, children }: DrillProbeProps) {
	return (
		<output data-drill data-owner={owner} hidden>
			{children}
		</output>
	);
}
