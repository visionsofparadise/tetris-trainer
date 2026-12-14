import { scope } from "opshot/react";
import { LabelRow } from "../../UI/LabelRow";
import { NarrationList } from "../UI/NarrationList";
import { NextButton } from "../UI/NextButton";
import { SpeedSlider } from "../UI/SpeedSlider";
import { useWatchBoard } from "./hooks/useWatchBoard";
import { useWatchControls } from "./hooks/useWatchControls";
import type { WatchHandle } from "./hooks/useDrillWatch";
import type { AppContext } from "../../../models/AppContext";
import type { BoardMark, BoardOverlay } from "../../../models/Board";
import type { ReactNode } from "react";

interface DrillWatchProps<R> {
	readonly watch: WatchHandle<R>;
	readonly caption: string;
	readonly next: string;
	readonly lines: ReadonlyArray<ReactNode>;
	readonly marks?: ReadonlyArray<BoardMark>;
	readonly overlays?: ReadonlyArray<BoardOverlay>;
	readonly showNext: boolean;
	readonly context: AppContext;
}

const DrillWatchView = <R,>({
	watch,
	caption,
	next,
	lines,
	marks,
	overlays,
	showNext,
	context,
}: DrillWatchProps<R>) => {
	const controls = useWatchControls(watch, context);
	const { speed, onSpeed, onDeal } = controls;

	useWatchBoard(watch.session, { marks, overlays, showNext }, context);

	return (
		<>
			<SpeedSlider value={speed} onChange={onSpeed} />
			<LabelRow label={caption} />
			<NarrationList lines={lines} className="-mt-2" />
			<NextButton label={next} onClick={onDeal} />
		</>
	);
};

export const DrillWatch = scope(DrillWatchView) as typeof DrillWatchView;
