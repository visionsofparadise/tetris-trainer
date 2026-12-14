import { Tab, Tabs } from "../../UI/Tabs";
import { TargetPractice } from "../Practice";
import { TargetWatch } from "../Watch";
import { TSpinsLearn } from "./Learn";
import { T_SPIN_STAGES } from "./utils/stages";
import type { AppContext } from "../../../../models/AppContext";
import type { FamilyId } from "../utils/families";
import type { FC } from "react";

const WATCH_FAMILIES: ReadonlyArray<FamilyId> = ["tsd", "tss", "mini", "tst"];

interface TSpinsProps {
	readonly context: AppContext;
}

export const TSpins: FC<TSpinsProps> = ({ context }) => (
	<Tabs title="T-spins" context={context}>
		<Tab label="Learn" view="t-spins/learn">
			<TSpinsLearn context={context} />
		</Tab>
		<Tab label="Watch" view="t-spins/watch">
			<TargetWatch families={WATCH_FAMILIES} context={context} />
		</Tab>
		<Tab label="Practice" view="t-spins/practice">
			<TargetPractice stages={T_SPIN_STAGES} context={context} />
		</Tab>
	</Tabs>
);
