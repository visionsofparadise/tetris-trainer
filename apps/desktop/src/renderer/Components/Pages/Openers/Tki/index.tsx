import { Tab, Tabs } from "../../UI/Tabs";
import { OpenerPractice } from "../Practice";
import { OpenerWatch } from "../Watch";
import { TkiLearn } from "./Learn";
import { TKI_BUILD } from "./utils/build";
import type { AppContext } from "../../../../models/AppContext";
import type { FC } from "react";

interface TkiProps {
	readonly context: AppContext;
}

export const Tki: FC<TkiProps> = ({ context }) => (
	<Tabs title="TKI-3" context={context}>
		<Tab label="Learn" view="tki-3/learn">
			<TkiLearn context={context} />
		</Tab>
		<Tab label="Watch" view="tki-3/watch">
			<OpenerWatch build={TKI_BUILD} name="TKI-3" context={context} />
		</Tab>
		<Tab label="Practice" view="tki-3/practice">
			<OpenerPractice build={TKI_BUILD} context={context} />
		</Tab>
	</Tabs>
);
