import { Tab, Tabs } from "../../UI/Tabs";
import { OpenerPractice } from "../Practice";
import { OpenerWatch } from "../Watch";
import { TkiMirroredLearn } from "./Learn";
import { TKI_MIRRORED_BUILD } from "./utils/build";
import type { AppContext } from "../../../../models/AppContext";
import type { FC } from "react";

interface TkiMirroredProps {
	readonly context: AppContext;
}

export const TkiMirrored: FC<TkiMirroredProps> = ({ context }) => (
	<Tabs title="TKI-3 mirrored" context={context}>
		<Tab label="Learn" view="tki-3-mirrored/learn">
			<TkiMirroredLearn context={context} />
		</Tab>
		<Tab label="Watch" view="tki-3-mirrored/watch">
			<OpenerWatch build={TKI_MIRRORED_BUILD} name="TKI-3 mirrored" context={context} />
		</Tab>
		<Tab label="Practice" view="tki-3-mirrored/practice">
			<OpenerPractice build={TKI_MIRRORED_BUILD} context={context} />
		</Tab>
	</Tabs>
);
