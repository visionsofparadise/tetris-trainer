import { IconButton } from "../../UI/IconButton";
import { ArrowIcon } from "../../UI/Icons";

interface NextButtonProps {
	readonly label: string;
	readonly onClick: () => void;
}

export function NextButton({ label, onClick }: NextButtonProps) {
	return (
		<IconButton label={label} className="shrink-0 self-end" onClick={onClick}>
			<ArrowIcon size={22} />
		</IconButton>
	);
}
