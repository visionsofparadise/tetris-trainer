import { scope } from "opshot/react";
import { PAGES } from "./utils/pages";
import type { AppContext } from "../../models/AppContext";

interface PagesProps {
	readonly context: AppContext;
}

export const Pages = scope<PagesProps>(({ context }) => {
	const { view } = context.navigation;
	const Page = PAGES[view];

	return <Page context={context} />;
});
