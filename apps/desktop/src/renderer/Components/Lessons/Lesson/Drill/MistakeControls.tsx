import { IconButton, PrimaryIconButton } from "../../../UI/IconButton";
import { ArrowIcon, PreviousIcon, ReplayIcon } from "../../../UI/Icons";
import type { PracticeControls } from "./hooks/usePracticeControls";

interface MistakeControlsProps {
	readonly controls: PracticeControls;
}

export function MistakeControls({ controls }: MistakeControlsProps) {
	const { isMistake, isRestart, onRetry, onContinue, retryLabel, continueLabel } = controls;

	return (
		<div className="mt-auto flex justify-between gap-2">
			{isMistake && isRestart ? (
				<PrimaryIconButton label={retryLabel} className="ml-auto" onClick={onRetry}>
					<ReplayIcon size={22} />
				</PrimaryIconButton>
			) : (
				<>
					<IconButton label={retryLabel} onClick={onRetry}>
						{isMistake ? <PreviousIcon size={22} /> : <ReplayIcon size={22} />}
					</IconButton>
					{isMistake && (
						<PrimaryIconButton label={continueLabel} onClick={onContinue}>
							<ArrowIcon size={22} />
						</PrimaryIconButton>
					)}
				</>
			)}
		</div>
	);
}
