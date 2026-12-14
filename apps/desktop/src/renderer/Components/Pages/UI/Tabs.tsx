import { scope } from "opshot/react";
import { useMemo, type FC, type ReactNode } from "react";
import { BackIcon } from "../../UI/Icons";
import { useLayout } from "../hooks/useLayout";
import { elementsOfType } from "../utils/elements";
import { SidePanel } from "./SidePanel";
import type { AppContext } from "../../../models/AppContext";
import type { View } from "../../../models/View";
import type { Crumb } from "../../Layout/Breadcrumbs";

interface TabProps {
	readonly label: string;
	readonly view: View;
	readonly children: ReactNode;
}

export const Tab: FC<TabProps> = ({ children }) => children;

interface TabsProps {
	readonly title: string;
	readonly children: ReactNode;
	readonly context: AppContext;
}

export const Tabs = scope<TabsProps>(({ title, children, context }) => {
	const { view, navigate } = context.navigation;
	const tabs = elementsOfType(children, Tab);
	const active = tabs.find((tab) => tab.props.view === view) ?? tabs[0];
	const firstView = tabs[0]?.props.view;
	const activeLabel = active?.props.label;

	const crumbs = useMemo(
		(): ReadonlyArray<Crumb> => [
			{ label: "Lessons", view: "free-play" },
			...(firstView === undefined ? [] : [{ label: title, view: firstView }]),
			...(activeLabel === undefined ? [] : [{ label: activeLabel, view }]),
		],
		[title, firstView, activeLabel, view],
	);

	useLayout({ crumbs }, context);

	return (
		<SidePanel title={title}>
			<div className="flex items-center justify-between gap-3">
				<button
					type="button"
					className="icon-button -m-1.5 size-8 bg-raised chamfer-6 hover:brightness-110"
					aria-label="Back to the menu"
					title="Back to the menu"
					onClick={() => navigate("free-play")}
				>
					<BackIcon size={14} />
				</button>
				{tabs.length > 1 && (
					<nav className="flex gap-0.5" aria-label={title}>
						{tabs.map((tab) => (
							<button
								key={tab.props.view}
								type="button"
								className="tab"
								aria-current={tab === active ? "page" : undefined}
								onClick={() => navigate(tab.props.view)}
							>
								{tab.props.label}
							</button>
						))}
					</nav>
				)}
			</div>
			{active}
		</SidePanel>
	);
});
