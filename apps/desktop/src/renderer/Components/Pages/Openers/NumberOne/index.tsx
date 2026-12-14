import { Tab, Tabs } from "../../UI/Tabs";
import { OpenerPractice } from "../Practice";
import { OpenerWatch } from "../Watch";
import { NumberOneLearn } from "./Learn";
import { NUMBER_ONE_BUILD } from "./utils/build";
import type { AppContext } from "../../../../models/AppContext";
import type { FC } from "react";

interface NumberOneProps {
	readonly context: AppContext;
}

export const NumberOne: FC<NumberOneProps> = ({ context }) => (
	<Tabs title="Number One" context={context}>
		<Tab label="Learn" view="number-one/learn">
			<NumberOneLearn context={context} />
		</Tab>
		<Tab label="Watch" view="number-one/watch">
			<OpenerWatch build={NUMBER_ONE_BUILD} name="Number One" context={context} />
		</Tab>
		<Tab label="Practice" view="number-one/practice">
			<OpenerPractice build={NUMBER_ONE_BUILD} context={context} />
		</Tab>
	</Tabs>
);
