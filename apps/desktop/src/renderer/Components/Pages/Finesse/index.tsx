import { Tab, Tabs } from "../UI/Tabs";
import { FinesseLearn } from "./Learn";
import { FinessePractice } from "./Practice";
import { FinesseWatch } from "./Watch";
import type { AppContext } from "../../../models/AppContext";
import type { FC } from "react";

interface FinesseProps {
	readonly context: AppContext;
}

export const Finesse: FC<FinesseProps> = ({ context }) => (
	<Tabs title="Finesse" context={context}>
		<Tab label="Learn" view="finesse/learn">
			<FinesseLearn context={context} />
		</Tab>
		<Tab label="Watch" view="finesse/watch">
			<FinesseWatch context={context} />
		</Tab>
		<Tab label="Practice" view="finesse/practice">
			<FinessePractice context={context} />
		</Tab>
	</Tabs>
);
