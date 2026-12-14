import { Mino } from "@tetris-trainer/game";
import { JGlyph, IGlyph, SGlyph, ZGlyph, OGlyph, TGlyph, LGlyph } from "../../../Board/Pieces/Glyphs";
import { SlideDeck } from "../../Slides/Deck";
import { Note } from "../../Slides/Note";
import { Slide } from "../../Slides/Slide";
import { OpenerDemoSlide } from "../Demo";
import { slotSpin, WAIT_IN_HOLD } from "../utils/notes";
import {
	T_POSITION,
	S_POSITION,
	I_POSITION,
	L_ON_O,
	L_ACROSS,
	L_ON_S,
	J_POSITION,
	Z_POSITION,
	O_POSITION,
	TKI_MIRRORED_BUILD,
} from "./utils/build";
import type { AppContext } from "../../../../models/AppContext";
import type { FC } from "react";

const SHAPE = [J_POSITION, I_POSITION, S_POSITION, Z_POSITION, O_POSITION];

interface TkiMirroredLearnProps {
	readonly context: AppContext;
}

export const TkiMirroredLearn: FC<TkiMirroredLearnProps> = ({ context }) => (
	<SlideDeck context={context}>
		<OpenerDemoSlide title="TKI-3 mirrored" build={TKI_MIRRORED_BUILD} context={context}>
			<Note aims={[T_POSITION]}>
				This is TKI-3 built the other way round, with the slot on the right. The <JGlyph />, <IGlyph />, <SGlyph />,{" "}
				<ZGlyph /> and <OGlyph /> build this shape, then the <TGlyph /> spins into the slot for a T-spin double.
			</Note>
		</OpenerDemoSlide>
		<Slide title="The slot" board={SHAPE} marks={[T_POSITION]} context={context}>
			<Note aims={[T_POSITION]}>{slotSpin("counterclockwise", "right")}</Note>
			<Note aims={[S_POSITION]}>
				The <SGlyph /> hangs over the slot, so the <TGlyph /> can't drop straight in.
			</Note>
		</Slide>
		<Slide title="Dependencies" board={SHAPE} marks={[T_POSITION]} context={context}>
			<Note aims={[I_POSITION, S_POSITION]}>
				The <SGlyph /> rests on the <IGlyph />, so the <IGlyph /> must come before the <SGlyph />.
			</Note>
			<Note aims={[T_POSITION]}>
				The <TGlyph /> needs the <JGlyph />, <IGlyph />, <SGlyph />, <ZGlyph /> and <OGlyph /> in first, but not the{" "}
				<LGlyph />.
			</Note>
		</Slide>
		<Slide
			title={
				<>
					<LGlyph />
				</>
			}
			board={SHAPE}
			marks={[L_ON_O, L_ACROSS, L_ON_S]}
			context={context}
		>
			<Note aims={[L_ON_O, L_ACROSS, L_ON_S]}>
				The setup doesn't need the <LGlyph />. Placing it in one of these spots sets up continuations.
			</Note>
			<Note aims={["hold"]}>Or keep it in hold through the T-spin and place it anywhere after.</Note>
			<Note aims={[]}>
				If the <LGlyph /> comes last, the setup is already done.
			</Note>
		</Slide>
		<Slide
			title="Hold"
			board={[J_POSITION, I_POSITION, Z_POSITION, O_POSITION, { hold: Mino.S }]}
			marks={[S_POSITION, T_POSITION]}
			context={context}
		>
			<Note aims={["hold"]}>{WAIT_IN_HOLD}</Note>
			<Note aims={[S_POSITION]}>
				An early <SGlyph /> can wait in hold until the <IGlyph /> is in.
			</Note>
			<Note aims={[T_POSITION]}>
				An early <TGlyph /> can wait in hold until the <JGlyph />, <IGlyph />, <SGlyph />, <ZGlyph /> and <OGlyph />{" "}
				are in.
			</Note>
		</Slide>
		<Slide
			title="Is it possible?"
			board={[]}
			marks={[]}
			queue={[Mino.T, Mino.S, Mino.J, Mino.O, Mino.I, Mino.Z, Mino.L]}
			context={context}
		>
			<Note aims={[]}>
				Look for pieces that come before what they need: an <SGlyph /> before the <IGlyph />, or a <TGlyph /> before
				any of the <JGlyph />, <IGlyph />, <SGlyph />, <ZGlyph /> and <OGlyph />. Here the <TGlyph /> and the{" "}
				<SGlyph /> both come early. Hold can't keep both, so this TKI-3 can't be built.
			</Note>
		</Slide>
	</SlideDeck>
);
