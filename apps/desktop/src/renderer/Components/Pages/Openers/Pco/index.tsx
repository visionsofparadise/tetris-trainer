import { Tab, Tabs } from "../../UI/Tabs";
import { OpenerPractice } from "../Practice";
import { OpenerWatch } from "../Watch";
import { PcoLearn } from "./Learn";
import { PCO_BUILD } from "./utils/build";
import type { AppContext } from "../../../../models/AppContext";
import type { FC } from "react";

interface PcoProps {
	readonly context: AppContext;
}

export const Pco: FC<PcoProps> = ({ context }) => (
	<Tabs title="PCO" context={context}>
		<Tab label="Learn" view="pco/learn">
			<PcoLearn context={context} />
		</Tab>
		<Tab label="Watch" view="pco/watch">
			<OpenerWatch build={PCO_BUILD} name="PCO" context={context} />
		</Tab>
		<Tab label="Practice" view="pco/practice">
			<OpenerPractice build={PCO_BUILD} context={context} />
		</Tab>
	</Tabs>
);
