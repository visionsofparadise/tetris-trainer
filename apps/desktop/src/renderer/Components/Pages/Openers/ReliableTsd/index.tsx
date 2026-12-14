import { Tab, Tabs } from "../../UI/Tabs";
import { OpenerPractice } from "../Practice";
import { OpenerWatch } from "../Watch";
import { ReliableTsdLearn } from "./Learn";
import { RELIABLE_TSD_BUILD } from "./utils/build";
import type { AppContext } from "../../../../models/AppContext";
import type { FC } from "react";

interface ReliableTsdProps {
	readonly context: AppContext;
}

export const ReliableTsd: FC<ReliableTsdProps> = ({ context }) => (
	<Tabs title="Reliable TSD" context={context}>
		<Tab label="Learn" view="reliable-tsd/learn">
			<ReliableTsdLearn context={context} />
		</Tab>
		<Tab label="Watch" view="reliable-tsd/watch">
			<OpenerWatch build={RELIABLE_TSD_BUILD} name="Reliable TSD" context={context} />
		</Tab>
		<Tab label="Practice" view="reliable-tsd/practice">
			<OpenerPractice build={RELIABLE_TSD_BUILD} context={context} />
		</Tab>
	</Tabs>
);
