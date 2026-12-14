import { Tab, Tabs } from "../../UI/Tabs";
import { WellsPractice } from "../Practice";
import { NINE_ZERO_STAGES, wellStage } from "../utils/stages";
import { WellsWatch } from "../Watch";
import { NineZeroLearn } from "./Learn";
import type { AppContext } from "../../../../models/AppContext";
import type { FC } from "react";

const WATCH_STAGE = wellStage("nine-zero");

interface NineZeroProps {
	readonly context: AppContext;
}

export const NineZero: FC<NineZeroProps> = ({ context }) => (
	<Tabs title="9-0 stacking" context={context}>
		<Tab label="Learn" view="nine-zero/learn">
			<NineZeroLearn context={context} />
		</Tab>
		<Tab label="Watch" view="nine-zero/watch">
			<WellsWatch stage={WATCH_STAGE} context={context} />
		</Tab>
		<Tab label="Practice" view="nine-zero/practice">
			<WellsPractice stages={NINE_ZERO_STAGES} context={context} />
		</Tab>
	</Tabs>
);
