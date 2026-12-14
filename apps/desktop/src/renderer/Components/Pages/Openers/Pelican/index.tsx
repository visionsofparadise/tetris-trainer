import { Tab, Tabs } from "../../UI/Tabs";
import { OpenerPractice } from "../Practice";
import { OpenerWatch } from "../Watch";
import { PelicanLearn } from "./Learn";
import { PELICAN_BUILD } from "./utils/build";
import type { AppContext } from "../../../../models/AppContext";
import type { FC } from "react";

interface PelicanProps {
	readonly context: AppContext;
}

export const Pelican: FC<PelicanProps> = ({ context }) => (
	<Tabs title="Pelican" context={context}>
		<Tab label="Learn" view="pelican/learn">
			<PelicanLearn context={context} />
		</Tab>
		<Tab label="Watch" view="pelican/watch">
			<OpenerWatch build={PELICAN_BUILD} name="Pelican" context={context} />
		</Tab>
		<Tab label="Practice" view="pelican/practice">
			<OpenerPractice build={PELICAN_BUILD} context={context} />
		</Tab>
	</Tabs>
);
