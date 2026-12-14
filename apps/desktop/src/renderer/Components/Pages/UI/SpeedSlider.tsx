import { StepSlider } from "./StepSlider";
import { formatSpeed } from "./utils/formatSpeed";
import type { FC } from "react";

const SPEED_STEPS: ReadonlyArray<number> = [0.5, 0.75, 1, 2, 4, 8];

interface SpeedSliderProps {
	readonly value: number;
	readonly onChange: (speed: number) => void;
}

export const SpeedSlider: FC<SpeedSliderProps> = ({ value, onChange }) => (
	<StepSlider label="Speed" steps={SPEED_STEPS} value={value} format={formatSpeed} onChange={onChange} />
);
