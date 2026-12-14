import { Mino, type Block, type Placement } from "@tetris-trainer/game";
import { LGlyph, JGlyph, OGlyph, TGlyph, SGlyph, ZGlyph, IGlyph } from "../../../Board/Pieces/Glyphs";
import { SlideDeck } from "../../Slides/Deck";
import { Note } from "../../Slides/Note";
import { Slide } from "../../Slides/Slide";
import { OpenerDemoSlide } from "../Demo";
import {
	T_POSITION,
	S_POSITION,
	Z_POSITION,
	I_UPRIGHT,
	PCO_BUILD,
	J_POSITION,
	L_POSITION,
	O_POSITION,
} from "./utils/build";
import type { AppContext } from "../../../../models/AppContext";
import type { FC } from "react";

const RECTANGLE = [J_POSITION, O_POSITION, L_POSITION];
const TRAPEZOID = [Z_POSITION, T_POSITION, S_POSITION];
const SHAPE = [...RECTANGLE, ...TRAPEZOID];

const I_FIRST_ROW: Placement = { mino: Mino.I, orientation: "spawn", column: 3, row: 0 };

const I_THIRD_ROW: Placement = { mino: Mino.I, orientation: "spawn", column: 3, row: 2 };

const UPRIGHT_FILL: ReadonlyArray<Placement> = [
	{ mino: Mino.J, orientation: "spawn", column: 4, row: 0 },
	{ mino: Mino.S, orientation: "right", column: 4, row: 1 },
	{ mino: Mino.T, orientation: "reverse", column: 5, row: 2 },
];

const GAP: ReadonlyArray<Block> = [
	...[3, 4, 5, 6].map((column): Block => [column, 0]),
	...[3, 4, 5].map((column): Block => [column, 1]),
	...[3, 4, 5, 6].map((column): Block => [column, 2]),
	...[3, 4, 5, 6, 7].map((column): Block => [column, 3]),
];

interface PcoLearnProps {
	readonly context: AppContext;
}

export const PcoLearn: FC<PcoLearnProps> = ({ context }) => (
	<SlideDeck context={context}>
		<OpenerDemoSlide title="PCO" build={PCO_BUILD} context={context}>
			<Note aims={RECTANGLE}>
				PCO, the Perfect Clear Opener, builds a shape from the first bag and fills it from the next. The <LGlyph />,{" "}
				<JGlyph /> and <OGlyph /> build a rectangle.
			</Note>
			<Note aims={TRAPEZOID}>
				The <TGlyph />, <SGlyph /> and <ZGlyph /> build a trapezoid.
			</Note>
			<Note aims={["hold"]}>
				The <IGlyph /> waits in hold from the moment it comes.
			</Note>
		</OpenerDemoSlide>
		<Slide title="Dependencies" board={[...SHAPE, { hold: Mino.I }]} marks={[]} context={context}>
			<Note aims={RECTANGLE}>
				The <OGlyph /> rests on the <JGlyph />, and the <LGlyph /> rests on both.
			</Note>
			<Note aims={[T_POSITION, S_POSITION]}>
				The <SGlyph /> rests on the <TGlyph />, so the <TGlyph /> goes in first.
			</Note>
			<Note aims={[Z_POSITION]}>
				A <ZGlyph /> that comes after the <TGlyph /> slides in under the <TGlyph />
				's nub.
			</Note>
		</Slide>
		<Slide title="Hold" board={[...TRAPEZOID, { hold: Mino.O }]} marks={[I_UPRIGHT]} context={context}>
			<Note aims={["hold"]}>
				A piece that comes before the pieces it needs waits in hold. Here the <OGlyph /> came before the <JGlyph />.
			</Note>
			<Note aims={[I_UPRIGHT]}>
				Hold keeps one piece, so the <IGlyph /> stands upright here instead.
			</Note>
		</Slide>
		<Slide
			title="Is it possible?"
			board={[]}
			marks={[]}
			queue={[Mino.S, Mino.O, Mino.Z, Mino.I, Mino.T, Mino.L, Mino.J]}
			context={context}
		>
			<Note aims={[]}>
				Look for pieces that come before what they need. Here the <SGlyph /> and the <OGlyph /> both come early.
				Hold can't keep both, so this shape can't be built.
			</Note>
			<Note aims={[]}>Other stackings of the same gap cover such orders. They're beyond this lesson.</Note>
		</Slide>
		<Slide title="The gap" board={[...SHAPE, { hold: Mino.I }]} marks={[]} context={context}>
			<Note aims={[GAP]}>
				The next bag and the held <IGlyph /> fill this gap for a perfect clear: four rows in ten pieces.
			</Note>
			<Note aims={["hold"]}>
				With the <IGlyph /> in hold, 84.64% of next bags make the perfect clear. With the <IGlyph /> upright, 61.19%
				do. That's why the <IGlyph /> waits in hold.
			</Note>
		</Slide>
		<Slide
			title={
				<>
					Upright <IGlyph />
				</>
			}
			board={[...SHAPE, { hold: Mino.I }]}
			marks={[I_UPRIGHT, ...UPRIGHT_FILL]}
			queue={[Mino.J, Mino.L, Mino.S, Mino.T, Mino.O, Mino.Z, Mino.I]}
			context={context}
		>
			<Note aims={[I_UPRIGHT]}>
				The next pieces decide where the <IGlyph /> goes. Here it stands upright at the gap's left edge.
			</Note>
			<Note aims={UPRIGHT_FILL}>
				The <JGlyph />, <SGlyph /> and <TGlyph /> fill the rest, and the <LGlyph /> stays in hold.
			</Note>
		</Slide>
		<Slide
			title={
				<>
					First-row <IGlyph />
				</>
			}
			board={[...SHAPE, { hold: Mino.I }]}
			marks={[I_FIRST_ROW]}
			queue={[Mino.Z, Mino.O, Mino.T, Mino.J, Mino.S, Mino.L, Mino.I]}
			context={context}
		>
			<Note aims={[I_FIRST_ROW]}>
				Here the <IGlyph /> lies on the first row and clears it, leaving three rows for the <OGlyph />, <TGlyph />{" "}
				and <JGlyph />.
			</Note>
		</Slide>
		<Slide
			title={
				<>
					Third-row <IGlyph />
				</>
			}
			board={[...SHAPE, { hold: Mino.I }]}
			marks={[I_THIRD_ROW]}
			queue={[Mino.Z, Mino.L, Mino.O, Mino.T, Mino.S, Mino.J, Mino.I]}
			context={context}
		>
			<Note aims={[I_THIRD_ROW]}>
				Here the <IGlyph /> lies on the third row and clears it, leaving three rows for the <LGlyph />, <OGlyph />{" "}
				and <TGlyph />.
			</Note>
		</Slide>
		<Slide
			title={
				<>
					The second <TGlyph />
				</>
			}
			board={[...SHAPE, { hold: Mino.I }]}
			marks={[]}
			context={context}
		>
			<Note aims={[T_POSITION]}>
				The first bag's <TGlyph /> leaves the gap needing a second <TGlyph />, so a <TGlyph /> early in the next bag
				makes the fill easiest.
			</Note>
			<Note aims={[GAP]}>
				Without one, a line cleared in the middle of the gap stands in for the <TGlyph />.
			</Note>
		</Slide>
	</SlideDeck>
);
