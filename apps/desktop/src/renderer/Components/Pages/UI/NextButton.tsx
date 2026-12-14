import { ArrowIcon } from "../../UI/Icons";
import { IconButton } from "./IconButton";
import type { FC } from "react";

interface NextButtonProps {
	readonly label: string;
	readonly onClick: () => void;
}

export const NextButton: FC<NextButtonProps> = ({ label, onClick }) => (
	<IconButton label={label} className="shrink-0 self-end" onClick={onClick}>
		<ArrowIcon size={22} />
	</IconButton>
);
