import { Tab, Tabs } from "../../UI/Tabs";
import { WellsPractice } from "../Practice";
import { SIX_THREE_STAGES, wellStage } from "../utils/stages";
import { WellsWatch } from "../Watch";
import { SixThreeLearn } from "./Learn";
import type { AppContext } from "../../../../models/AppContext";
import type { FC } from "react";

const WATCH_STAGE = wellStage("six-three");

interface SixThreeProps {
	readonly context: AppContext;
}

export const SixThree: FC<SixThreeProps> = ({ context }) => (
	<Tabs title="6-3 stacking" context={context}>
		<Tab label="Learn" view="six-three/learn">
			<SixThreeLearn context={context} />
		</Tab>
		<Tab label="Watch" view="six-three/watch">
			<WellsWatch stage={WATCH_STAGE} context={context} />
		</Tab>
		<Tab label="Practice" view="six-three/practice">
			<WellsPractice stages={SIX_THREE_STAGES} context={context} />
		</Tab>
	</Tabs>
);
