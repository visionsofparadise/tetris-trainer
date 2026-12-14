import { ArrowIcon, PreviousIcon, ReplayIcon, ResetIcon } from "../../UI/Icons";
import { IconButton, PrimaryIconButton } from "../UI/IconButton";
import type { PracticeControls } from "./hooks/usePracticeControls";
import type { FC } from "react";

interface MistakeControlsProps {
	readonly controls: PracticeControls;
}

export const MistakeControls: FC<MistakeControlsProps> = ({ controls }) => {
	const { isMistake, isRestart, onRetry, onContinue, onReset, retryLabel, continueLabel } = controls;

	return (
		<div className="mt-auto flex justify-between gap-2">
			{isMistake && isRestart ? (
				<PrimaryIconButton label={retryLabel} className="ml-auto" onClick={onRetry}>
					<ReplayIcon size={22} />
				</PrimaryIconButton>
			) : (
				<>
					<div className="flex gap-2">
						{!isRestart && (
							<IconButton label="Reset the stage" onClick={onReset}>
								<ResetIcon size={22} />
							</IconButton>
						)}
						<IconButton label={retryLabel} onClick={onRetry}>
							{isMistake ? <PreviousIcon size={22} /> : <ReplayIcon size={22} />}
						</IconButton>
					</div>
					{isMistake && (
						<PrimaryIconButton label={continueLabel} onClick={onContinue}>
							<ArrowIcon size={22} />
						</PrimaryIconButton>
					)}
				</>
			)}
		</div>
	);
};
