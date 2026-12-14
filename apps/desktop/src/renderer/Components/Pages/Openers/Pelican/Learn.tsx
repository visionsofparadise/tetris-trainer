import { Mino } from "@tetris-trainer/game";
import { SGlyph, ZGlyph, JGlyph, OGlyph, LGlyph, IGlyph, TGlyph } from "../../../Board/Pieces/Glyphs";
import { SlideDeck } from "../../Slides/Deck";
import { Note } from "../../Slides/Note";
import { Slide } from "../../Slides/Slide";
import { OpenerDemoSlide } from "../Demo";
import { WAIT_IN_HOLD } from "../utils/notes";
import {
	T_POSITION,
	L_POSITION,
	S_POSITION,
	Z_POSITION,
	J_POSITION,
	O_POSITION,
	I_POSITION,
	PELICAN_BUILD,
} from "./utils/build";
import type { AppContext } from "../../../../models/AppContext";
import type { Placement } from "@tetris-trainer/game";
import type { FC } from "react";

const SETUP: ReadonlyArray<Placement> = [S_POSITION, Z_POSITION, J_POSITION, O_POSITION, L_POSITION, I_POSITION];

interface PelicanLearnProps {
	readonly context: AppContext;
}

export const PelicanLearn: FC<PelicanLearnProps> = ({ context }) => (
	<SlideDeck context={context}>
		<OpenerDemoSlide title="Pelican" build={PELICAN_BUILD} context={context}>
			<Note aims={[T_POSITION]}>
				Pelican is a first-bag opener. The <SGlyph />, <ZGlyph />, <JGlyph />, <OGlyph />, <LGlyph /> and <IGlyph />{" "}
				build this shape, then the <TGlyph /> spins into the slot for a T-spin double.
			</Note>
		</OpenerDemoSlide>
		<Slide title="The slot" board={SETUP} marks={[T_POSITION]} context={context}>
			<Note aims={[T_POSITION]}>
				Spin the <TGlyph /> in: turn it counterclockwise, soft drop it down the open column, then turn it
				counterclockwise again.
			</Note>
			<Note aims={[L_POSITION]}>
				The <LGlyph />
				's hook hangs over the slot, so the <TGlyph /> can't drop straight in.
			</Note>
			<Note aims={[]}>
				The double clears the two middle rows. The bottom row and the <LGlyph />
				's hook stay for the second bag.
			</Note>
		</Slide>
		<Slide title="Dependencies" board={SETUP} marks={[T_POSITION]} context={context}>
			<Note aims={[S_POSITION, Z_POSITION]}>
				The <ZGlyph /> rests on the <SGlyph />, so the <SGlyph /> must come before the <ZGlyph />.
			</Note>
			<Note aims={[J_POSITION, O_POSITION, L_POSITION]}>
				The <OGlyph /> and the <LGlyph /> rest on the <JGlyph />, so the <JGlyph /> must come before both.
			</Note>
			<Note aims={[T_POSITION]}>
				The <TGlyph /> needs every other piece in first.
			</Note>
		</Slide>
		<Slide
			title="Hold"
			board={[S_POSITION, Z_POSITION, I_POSITION, { hold: Mino.L }]}
			marks={[J_POSITION, L_POSITION, T_POSITION]}
			context={context}
		>
			<Note aims={["hold"]}>{WAIT_IN_HOLD}</Note>
			<Note aims={[L_POSITION]}>
				An early <LGlyph /> can wait in hold until the <JGlyph /> is in.
			</Note>
			<Note aims={[T_POSITION]}>
				An early <TGlyph /> can wait in hold until every other piece is in.
			</Note>
		</Slide>
		<Slide
			title="Is it possible?"
			board={[]}
			marks={[]}
			queue={[Mino.S, Mino.L, Mino.O, Mino.J, Mino.Z, Mino.I, Mino.T]}
			context={context}
		>
			<Note aims={[]}>
				With the <SGlyph /> before the <ZGlyph /> and the <JGlyph /> before the <LGlyph /> and <OGlyph />, only the{" "}
				<TGlyph /> ever waits, so Pelican always builds.
			</Note>
			<Note aims={[]}>
				Here the <LGlyph /> and the <OGlyph /> both come before the <JGlyph />. Hold can't keep both, so Pelican
				can't be built, even with the <SGlyph /> first.
			</Note>
		</Slide>
	</SlideDeck>
);
