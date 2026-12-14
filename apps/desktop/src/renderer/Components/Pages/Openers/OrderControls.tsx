import { ArrowIcon, CrossIcon, PreviousIcon, ReplayIcon } from "../../UI/Icons";
import { IconButton, PrimaryIconButton } from "../UI/IconButton";
import type { FC } from "react";

interface OrderControlsProps {
	readonly isMistake: boolean;
	readonly canCallImpossible: boolean;
	readonly onRestart: () => void;
	readonly onRetry: () => void;
	readonly onImpossible: () => void;
	readonly onDeal: () => void;
}

export const OrderControls: FC<OrderControlsProps> = ({
	isMistake,
	canCallImpossible,
	onRestart,
	onRetry,
	onImpossible,
	onDeal,
}) => (
	<div className="mt-auto flex justify-between gap-2">
		<div className="flex gap-2">
			<IconButton label="Restart the order" onClick={onRestart}>
				<ReplayIcon size={22} />
			</IconButton>
			{isMistake && (
				<PrimaryIconButton label="Retry from the mistake" onClick={onRetry}>
					<PreviousIcon size={22} />
				</PrimaryIconButton>
			)}
		</div>
		<div className="flex gap-2">
			{canCallImpossible && (
				<button className="button-primary" type="button" onClick={onImpossible}>
					<CrossIcon />
					Impossible
				</button>
			)}
			<IconButton label="New order" onClick={onDeal}>
				<ArrowIcon size={22} />
			</IconButton>
		</div>
	</div>
);
