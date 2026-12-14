import { CheckIcon } from "../../UI/Icons";
import { LabelRow } from "../../UI/LabelRow";
import type { ReactNode, FC } from "react";

interface PracticeProgressProps {
	readonly label: ReactNode;
	readonly value: string;
	readonly isMistake: boolean;
	readonly isPassed: boolean;
}

export const PracticeProgress: FC<PracticeProgressProps> = ({ label, value, isMistake, isPassed }) => (
	<div className="flex flex-col gap-4">
		<LabelRow label={label} detail={value} tone={isMistake ? "pink" : "lime"} />
		{isPassed && <LabelRow label="Stage passed" detail={<CheckIcon size={14} />} />}
	</div>
);
