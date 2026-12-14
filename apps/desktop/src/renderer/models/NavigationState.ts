import { createMutableState } from "opshot";
import { toward, type Navigation } from "../utils/navigation";
import type { View } from "./View";

export interface NavigationState {
	view: View;
	back: View;
	navigate: (next: View) => void;
}

const showAddress = (view: View): void => window.history.replaceState(null, "", `#${view}`);

export const createNavigationState = (start: Navigation): NavigationState => {
	const navigation: NavigationState = createMutableState<NavigationState>({
		...start,

		navigate: (next) => {
			const { view, back } = toward(navigation, next);

			navigation.view = view;
			navigation.back = back;
			showAddress(view);
		},
	});

	showAddress(start.view);

	return navigation;
};
