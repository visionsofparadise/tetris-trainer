import { scope } from "opshot/react";
import { Board } from "../Board";
import { PAUSE_HINT } from "../Board/utils/pauseKey";
import { Decorations } from "./Decorations";
import { Header } from "./Header";
import { useCellSize } from "./hooks/useCellSize";
import { PauseButton } from "./PauseButton";
import { stageVariables } from "./utils/stageLayout";
import { VolumeReadout } from "./VolumeReadout";
import type { AppContext } from "../../models/AppContext";
import type { ReactNode } from "react";

interface LayoutProps {
	readonly children: ReactNode;
	readonly context: AppContext;
}

export const Layout = scope<LayoutProps>(({ children, context }) => {
	const { board, layout } = context;
	const { isPausable } = board;
	const { crumbs, hints, actions, card } = layout;
	const cell = useCellSize();

	return (
		<div className="backdrop relative isolate flex h-dvh flex-col overflow-hidden">
			<Decorations context={context} />
			<Header
				crumbs={crumbs}
				actions={
					<>
						{isPausable && <PauseButton context={context} />}
						{actions}
					</>
				}
				context={context}
			/>
			<main className="flex min-h-0 flex-1 items-center justify-center px-8 py-9">
				<div className="flex items-start gap-[52px] pt-(--label-band)" style={stageVariables(cell)}>
					<Board context={context}>{card}</Board>
					{children}
				</div>
			</main>
			<footer className="pointer-events-none absolute inset-x-8 bottom-[22px] flex justify-between">
				<span className="caption">{(isPausable ? [...hints, PAUSE_HINT] : hints).join(" · ")}</span>
				<VolumeReadout context={context} />
			</footer>
		</div>
	);
});
