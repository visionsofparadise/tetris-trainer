import { Mino, type Placement } from "@tetris-trainer/game";
import { IGlyph, JGlyph, LGlyph, OGlyph, SGlyph, TGlyph, ZGlyph } from "../../../Board/Pieces/Glyphs";
import { SlideDeck } from "../../Slides/Deck";
import { Note } from "../../Slides/Note";
import { Slide } from "../../Slides/Slide";
import { OpenerDemoSlide } from "../Demo";
import {
	I_POSITION,
	J_ACROSS,
	J_ON_O,
	J_ON_Z,
	L_POSITION,
	O_POSITION,
	S_POSITION,
	T_POSITION,
	TKI_BUILD,
	Z_POSITION,
} from "./utils/build";
import type { AppContext } from "../../../../models/AppContext";
import type { FC } from "react";

const SETUP: ReadonlyArray<Placement> = [L_POSITION, I_POSITION, Z_POSITION, S_POSITION, O_POSITION];

interface TkiLearnProps {
	readonly context: AppContext;
}

export const TkiLearn: FC<TkiLearnProps> = ({ context }) => (
	<SlideDeck context={context}>
		<OpenerDemoSlide title="TKI-3" build={TKI_BUILD} context={context}>
			<Note aims={[T_POSITION]}>
				TKI-3 is a first-bag opener. The <LGlyph />, <IGlyph />, <ZGlyph />, <SGlyph /> and <OGlyph /> build this
				shape, then the <TGlyph /> spins into the slot for a T-spin double.
			</Note>
		</OpenerDemoSlide>
		<Slide title="The slot" board={SETUP} marks={[T_POSITION]} context={context}>
			<Note aims={[T_POSITION]}>
				The slot is three wide and two deep. Spin the <TGlyph /> in: turn it clockwise, move it left of the slot,
				soft drop, then turn it clockwise again.
			</Note>
			<Note aims={[Z_POSITION]}>
				The <ZGlyph /> hangs over the slot, so the <TGlyph /> can't drop straight in.
			</Note>
		</Slide>
		<Slide title="Dependencies" board={SETUP} marks={[T_POSITION]} context={context}>
			<Note aims={[I_POSITION, Z_POSITION]}>
				The <ZGlyph /> rests on the <IGlyph />, so the <IGlyph /> must come before the <ZGlyph />.
			</Note>
			<Note aims={[T_POSITION]}>
				The <TGlyph /> needs the <LGlyph />, <IGlyph />, <ZGlyph />, <SGlyph /> and <OGlyph /> in first, but not the{" "}
				<JGlyph />.
			</Note>
		</Slide>
		<Slide title={<JGlyph />} board={SETUP} marks={[J_ON_O, J_ACROSS, J_ON_Z]} context={context}>
			<Note aims={[J_ON_O, J_ACROSS, J_ON_Z]}>
				The setup doesn't need the <JGlyph />. Placing it in one of these spots sets up continuations.
			</Note>
			<Note aims={["hold"]}>Or keep it in hold through the T-spin and place it anywhere after.</Note>
			<Note aims={[]}>
				If the <JGlyph /> comes last, the setup is already done.
			</Note>
		</Slide>
		<Slide
			title="Hold"
			board={[L_POSITION, I_POSITION, S_POSITION, O_POSITION, { hold: Mino.Z }]}
			marks={[Z_POSITION, T_POSITION]}
			context={context}
		>
			<Note aims={["hold"]}>
				A piece that comes before the pieces it needs waits in hold. A swap brings it back once its support is in.
			</Note>
			<Note aims={[Z_POSITION]}>
				An early <ZGlyph /> can wait in hold until the <IGlyph /> is in.
			</Note>
			<Note aims={[T_POSITION]}>
				An early <TGlyph /> can wait in hold until the <LGlyph />, <IGlyph />, <ZGlyph />, <SGlyph /> and <OGlyph />{" "}
				are in.
			</Note>
		</Slide>
		<Slide
			title="Is it possible?"
			board={[]}
			marks={[]}
			queue={[Mino.T, Mino.Z, Mino.L, Mino.O, Mino.I, Mino.S, Mino.J]}
			context={context}
		>
			<Note aims={[]}>
				Look for pieces that come before what they need: a <ZGlyph /> before the <IGlyph />, or a <TGlyph /> before
				any of the <LGlyph />, <IGlyph />, <ZGlyph />, <SGlyph /> and <OGlyph />. Here the <TGlyph /> and the{" "}
				<ZGlyph /> both come early. Hold can't keep both, so TKI-3 can't be built.
			</Note>
		</Slide>
	</SlideDeck>
);
