import { Mino } from "@tetris-trainer/game";
import { OGlyph, LGlyph, IGlyph, SGlyph, JGlyph, ZGlyph, TGlyph } from "../../../Board/Pieces/Glyphs";
import { SlideDeck } from "../../Slides/Deck";
import { Note } from "../../Slides/Note";
import { Slide } from "../../Slides/Slide";
import { OpenerDemoSlide } from "../Demo";
import { slotSpin, WAIT_IN_HOLD } from "../utils/notes";
import {
	T_POSITION,
	Z_POSITION,
	J_POSITION,
	S_POSITION,
	I_POSITION,
	O_POSITION,
	L_POSITION,
	RELIABLE_TSD_BUILD,
} from "./utils/build";
import type { AppContext } from "../../../../models/AppContext";
import type { FC } from "react";

const SETUP = [O_POSITION, L_POSITION, I_POSITION, S_POSITION, J_POSITION, Z_POSITION];

interface ReliableTsdLearnProps {
	readonly context: AppContext;
}

export const ReliableTsdLearn: FC<ReliableTsdLearnProps> = ({ context }) => (
	<SlideDeck context={context}>
		<OpenerDemoSlide title="Reliable TSD" build={RELIABLE_TSD_BUILD} context={context}>
			<Note aims={[T_POSITION]}>
				Reliable TSD is a first-bag opener by Yuu. The <OGlyph />, <LGlyph />, <IGlyph />, <SGlyph />, <JGlyph />{" "}
				and <ZGlyph /> build this shape, then the <TGlyph /> spins into the slot for a T-spin double.
			</Note>
		</OpenerDemoSlide>
		<Slide title="The slot" board={SETUP} marks={[T_POSITION]} context={context}>
			<Note aims={[T_POSITION]}>{slotSpin("clockwise", "right")}</Note>
			<Note aims={[Z_POSITION]}>
				The <ZGlyph /> hangs over the slot, so the <TGlyph /> can't drop straight in.
			</Note>
		</Slide>
		<Slide title="Dependencies" board={SETUP} marks={[T_POSITION]} context={context}>
			<Note aims={[J_POSITION, Z_POSITION]}>
				The <ZGlyph /> rests on the <JGlyph />, so the <JGlyph /> must come before the <ZGlyph />.
			</Note>
			<Note aims={[S_POSITION]}>
				The <SGlyph /> rests on the <IGlyph /> or the <LGlyph />, so one of them must come before the <SGlyph />.
			</Note>
			<Note aims={[T_POSITION]}>
				The <TGlyph /> needs all six other pieces in first.
			</Note>
		</Slide>
		<Slide
			title={
				<>
					Late <IGlyph />
				</>
			}
			board={[O_POSITION, L_POSITION, S_POSITION, J_POSITION, Z_POSITION]}
			marks={[I_POSITION]}
			context={context}
		>
			<Note aims={[I_POSITION]}>
				The <LGlyph /> covers the <IGlyph />
				's spot. Before the <JGlyph />, slide the <IGlyph /> in along the floor from the right wall.
			</Note>
			<Note aims={[J_POSITION]}>
				Once the <JGlyph /> is in, drop the <IGlyph /> upright into the slot and spin it counterclockwise under the{" "}
				<LGlyph />.
			</Note>
		</Slide>
		<Slide
			title={
				<>
					Late <LGlyph />
				</>
			}
			board={[O_POSITION, I_POSITION, S_POSITION, J_POSITION, Z_POSITION]}
			marks={[L_POSITION]}
			context={context}
		>
			<Note aims={[L_POSITION]}>
				The <SGlyph /> covers the <LGlyph />
				's spot. Before the <OGlyph />, slide the <LGlyph /> in along the floor from the left wall.
			</Note>
			<Note aims={[O_POSITION]}>
				Once the <OGlyph /> is in, stand the <LGlyph /> on the <IGlyph /> and spin it clockwise under the <SGlyph />
				.
			</Note>
		</Slide>
		<Slide
			title="Hold"
			board={[O_POSITION, L_POSITION, I_POSITION, S_POSITION, { hold: Mino.Z }]}
			marks={[J_POSITION, Z_POSITION, T_POSITION]}
			context={context}
		>
			<Note aims={["hold"]}>{WAIT_IN_HOLD}</Note>
			<Note aims={[Z_POSITION]}>
				An early <ZGlyph /> waits in hold until the <JGlyph /> is in.
			</Note>
			<Note aims={[S_POSITION]}>
				An early <SGlyph /> waits in hold until the <IGlyph /> or the <LGlyph /> is in.
			</Note>
			<Note aims={[T_POSITION]}>
				An early <TGlyph /> waits in hold until the other six are in.
			</Note>
		</Slide>
		<Slide
			title="Is it possible?"
			board={[]}
			marks={[]}
			queue={[Mino.T, Mino.Z, Mino.O, Mino.J, Mino.L, Mino.I, Mino.S]}
			context={context}
		>
			<Note aims={[]}>
				Look for pieces that come before what they need: a <ZGlyph /> before the <JGlyph />, an <SGlyph /> before
				both the <IGlyph /> and the <LGlyph />, or a <TGlyph /> before any other piece. Here the <TGlyph /> and the{" "}
				<ZGlyph /> both come early. Hold can't keep both, so Reliable TSD can't be built.
			</Note>
		</Slide>
	</SlideDeck>
);
