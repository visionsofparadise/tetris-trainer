import { Tab, Tabs } from "../../UI/Tabs";
import { TargetPractice } from "../Practice";
import { TargetWatch } from "../Watch";
import { SpinsLearn } from "./Learn";
import { SPIN_STAGES } from "./utils/stages";
import type { AppContext } from "../../../../models/AppContext";
import type { FamilyId } from "../utils/families";
import type { FC } from "react";

const WATCH_FAMILIES: ReadonlyArray<FamilyId> = ["s-z", "l-j"];

interface SpinsProps {
	readonly context: AppContext;
}

export const Spins: FC<SpinsProps> = ({ context }) => (
	<Tabs title="Spins and kicks" context={context}>
		<Tab label="Learn" view="spins/learn">
			<SpinsLearn context={context} />
		</Tab>
		<Tab label="Watch" view="spins/watch">
			<TargetWatch families={WATCH_FAMILIES} context={context} />
		</Tab>
		<Tab label="Practice" view="spins/practice">
			<TargetPractice stages={SPIN_STAGES} context={context} />
		</Tab>
	</Tabs>
);
