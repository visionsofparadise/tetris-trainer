import { Mino } from "@tetris-trainer/game";
import { JGlyph, IGlyph, OGlyph, LGlyph, ZGlyph, SGlyph, TGlyph } from "../../../Board/Pieces/Glyphs";
import { SlideDeck } from "../../Slides/Deck";
import { Note } from "../../Slides/Note";
import { Slide } from "../../Slides/Slide";
import { OpenerDemoSlide } from "../Demo";
import { WAIT_IN_HOLD } from "../utils/notes";
import {
	T_POSITION,
	L_POSITION,
	J_POSITION,
	I_POSITION,
	O_POSITION,
	Z_POSITION,
	S_POSITION,
	NUMBER_ONE_BUILD,
} from "./utils/build";
import type { AppContext } from "../../../../models/AppContext";
import type { Block, Placement } from "@tetris-trainer/game";
import type { FC } from "react";

const FLOATING_MINO: Block = [8, 3];

const SETUP: ReadonlyArray<Placement> = [J_POSITION, I_POSITION, O_POSITION, L_POSITION, Z_POSITION, S_POSITION];

interface NumberOneLearnProps {
	readonly context: AppContext;
}

export const NumberOneLearn: FC<NumberOneLearnProps> = ({ context }) => (
	<SlideDeck context={context}>
		<OpenerDemoSlide title="Number One" build={NUMBER_ONE_BUILD} context={context}>
			<Note aims={[T_POSITION]}>
				Number One is a first-bag opener. The <JGlyph />, <IGlyph />, <OGlyph />, <LGlyph />, <ZGlyph /> and{" "}
				<SGlyph /> build this platform, then the <TGlyph /> spins in upright for a T-spin double.
			</Note>
		</OpenerDemoSlide>
		<Slide title="The slot" board={SETUP} marks={[T_POSITION]} context={context}>
			<Note aims={[T_POSITION]}>
				The slot stands upright, as in STSD. Spin the <TGlyph /> in: move it two left, soft drop onto the <IGlyph />
				, move it one right under the <LGlyph />, then turn it counterclockwise.
			</Note>
			<Note aims={[L_POSITION]}>
				The <LGlyph /> hangs over the slot, so the <TGlyph /> can't drop straight in.
			</Note>
			<Note aims={[[FLOATING_MINO]]}>
				The double leaves one <SGlyph /> mino floating in row 2. Filling under it is a later lesson.
			</Note>
		</Slide>
		<Slide title="Dependencies" board={SETUP} marks={[T_POSITION]} context={context}>
			<Note aims={[J_POSITION, I_POSITION]}>
				The <IGlyph /> rests on the <JGlyph />, so the <JGlyph /> must come before the <IGlyph />.
			</Note>
			<Note aims={[O_POSITION, L_POSITION, Z_POSITION]}>
				The <LGlyph /> and the <ZGlyph /> rest on the <OGlyph />, so the <OGlyph /> must come before both.
			</Note>
			<Note aims={[Z_POSITION, S_POSITION]}>
				The <SGlyph /> rests on the <ZGlyph />, so the <ZGlyph /> must come before the <SGlyph />.
			</Note>
			<Note aims={[T_POSITION]}>
				The <TGlyph /> needs all six pieces in first.
			</Note>
		</Slide>
		<Slide
			title="Hold"
			board={[J_POSITION, I_POSITION, O_POSITION, L_POSITION, Z_POSITION, { hold: Mino.S }]}
			marks={[S_POSITION, T_POSITION]}
			context={context}
		>
			<Note aims={["hold"]}>{WAIT_IN_HOLD}</Note>
			<Note aims={[S_POSITION]}>
				An early <SGlyph /> can wait in hold until the <ZGlyph /> is in.
			</Note>
			<Note aims={[T_POSITION]}>
				The <TGlyph /> always waits for the other six, so an early <TGlyph /> takes the hold.
			</Note>
		</Slide>
		<Slide
			title="Is it possible?"
			board={[]}
			marks={[]}
			queue={[Mino.L, Mino.T, Mino.O, Mino.J, Mino.I, Mino.Z, Mino.S]}
			context={context}
		>
			<Note aims={[]}>
				Look for pieces that come before what they need: an <IGlyph /> before the <JGlyph />, an <LGlyph /> or{" "}
				<ZGlyph /> before the <OGlyph />, an <SGlyph /> before the <ZGlyph />, or a <TGlyph /> before any of the
				six. Here the <LGlyph /> and the <TGlyph /> both come early. Hold can't keep both, so Number One can't be
				built.
			</Note>
		</Slide>
	</SlideDeck>
);
