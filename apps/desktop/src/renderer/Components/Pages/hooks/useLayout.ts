import { useLayoutEffect } from "react";
import type { AppContext } from "../../../models/AppContext";
import type { LayoutFields, LayoutState } from "../../../models/LayoutState";

const useLayoutField = <K extends keyof LayoutFields>(
	layout: LayoutState,
	key: K,
	value: LayoutFields[K] | undefined,
): void =>
	useLayoutEffect(() => {
		if (value === undefined) return;

		layout.set(key, value);

		return () => layout.clear(key);
	}, [layout, key, value]);

export const useLayout = ({ crumbs, hints, actions, card }: Partial<LayoutFields>, context: AppContext): void => {
	const { layout } = context;

	useLayoutField(layout, "crumbs", crumbs);
	useLayoutField(layout, "hints", hints);
	useLayoutField(layout, "actions", actions);
	useLayoutField(layout, "card", card);
};
