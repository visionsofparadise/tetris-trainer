import { createMutableState, ignore } from "opshot";
import type { Crumb } from "../Components/Layout/Breadcrumbs";
import type { ReactNode } from "react";

export interface LayoutFields {
	crumbs: ReadonlyArray<Crumb>;
	hints: ReadonlyArray<string>;
	actions: ReactNode;
	card: ReactNode;
}

export interface LayoutState extends LayoutFields {
	set: <K extends keyof LayoutFields>(key: K, value: LayoutFields[K]) => void;
	clear: (key: keyof LayoutFields) => void;
}

const EMPTY: LayoutFields = { crumbs: [], hints: [], actions: null, card: null };

export const createLayoutState = (): LayoutState => {
	const layout: LayoutState = createMutableState<LayoutState>({
		...EMPTY,

		set: (key, value) => {
			const fields: LayoutFields = layout;

			fields[key] = ignore(value);
		},

		clear: (key) => layout.set(key, EMPTY[key]),
	});

	return layout;
};
