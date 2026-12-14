import { Mino } from "@tetris-trainer/game";
import { TGlyph, OGlyph, LGlyph, JGlyph, IGlyph } from "../../../Board/Pieces/Glyphs";
import { SlideDeck } from "../../Slides/Deck";
import { Note } from "../../Slides/Note";
import { Slide } from "../../Slides/Slide";
import { wellTint } from "../utils/overlays";
import {
	OPEN_WELL,
	SLOT_T,
	BRIDGE_O,
	placed,
	cellsOf,
	FLAT_BOX,
	CLOSED_BOX,
	ghosts,
	SPIKE_I,
	LEFT_I,
	LEFT_T,
	SIX_THREE_COUNT,
	countOf,
} from "../utils/slides";
import { SIX_THREE_WELL, wellStage } from "../utils/stages";
import type { AppContext } from "../../../../models/AppContext";
import type { FC } from "react";

interface SixThreeLearnProps {
	readonly context: AppContext;
}

export const SixThreeLearn: FC<SixThreeLearnProps> = ({ context }) => (
	<SlideDeck context={context}>
		<Slide
			title="Why 6-3"
			board={placed([
				[Mino.O, "spawn", 0, 0],
				[Mino.O, "spawn", 2, 0],
				[Mino.I, "right", 4, 0],
				[Mino.I, "right", 5, 0],
				[Mino.Z, "right", 7, 0],
				[Mino.J, "left", 8, 0],
				[Mino.L, "reverse", 0, 2],
				[Mino.L, "spawn", 1, 2],
				[Mino.Z, "right", 7, 2],
				[Mino.L, "left", 8, 3],
				[Mino.L, "right", 0, 4],
				[Mino.T, "spawn", 3, 4],
				[Mino.O, "spawn", 6, 4],
				[Mino.J, "reverse", 3, 5],
			])}
			marks={[SLOT_T]}
			overlays={[wellTint(SIX_THREE_WELL)]}
			context={context}
		>
			<Note aims={[OPEN_WELL]}>6-3 leaves the well in the seventh column.</Note>
			<Note aims={[SLOT_T]}>
				A flat six-side forms T-spin setups at the top: this <TGlyph /> spins in and clears two rows.
			</Note>
			<Note aims={[BRIDGE_O]}>
				The <OGlyph /> bridges the well for it. This lesson keeps the well open and clears by quads, so T-spins come
				later.
			</Note>
		</Slide>
		<Slide
			title="The three-side"
			board={placed([
				[Mino.Z, "right", 0, 0],
				[Mino.I, "spawn", 1, 0],
				[Mino.S, "right", 4, 0],
				[Mino.O, "spawn", 2, 1],
				[Mino.L, "reverse", 0, 2],
				[Mino.J, "reverse", 3, 2],
			])}
			marks={[]}
			overlays={[wellTint(SIX_THREE_WELL), ...ghosts([...FLAT_BOX, ...CLOSED_BOX])]}
			context={context}
		>
			<Note aims={[cellsOf(FLAT_BOX)]}>
				<LGlyph />, <OGlyph /> and <JGlyph /> build the three-wide side quickly.
			</Note>
			<Note aims={[cellsOf(CLOSED_BOX)]}>
				Three pieces fill each 3×4 box, so the side comes out flat every four rows.
			</Note>
		</Slide>
		<Slide
			title={
				<>
					<TGlyph /> and <IGlyph /> go left
				</>
			}
			board={placed([
				[Mino.L, "right", 0, 0],
				[Mino.J, "spawn", 2, 0],
				[Mino.J, "reverse", 3, 0],
				[Mino.Z, "right", 7, 0],
				[Mino.J, "left", 8, 0],
				[Mino.L, "left", 0, 1],
				[Mino.L, "reverse", 7, 2],
			])}
			marks={[LEFT_I, LEFT_T]}
			overlays={[wellTint(SIX_THREE_WELL), { kind: "ghost", cells: SPIKE_I, tone: "pink", label: null }]}
			context={context}
		>
			<Note aims={[SPIKE_I]}>
				An <IGlyph /> lies flat only across four columns: on the three-side it stands as a spike.
			</Note>
			<Note aims={[LEFT_I]}>
				So the <IGlyph /> goes on the six-side.
			</Note>
			<Note aims={[LEFT_T]}>
				The <TGlyph /> goes there too, where the six-side's T-spin setups take it.
			</Note>
		</Slide>
		<Slide
			title="Count to 4"
			board={SIX_THREE_COUNT}
			marks={[]}
			overlays={[wellTint(SIX_THREE_WELL), countOf(SIX_THREE_COUNT, wellStage("six-three"))]}
			context={context}
		>
			<Note aims={[]}>
				Count the complete rows above the well floor. At four, the <IGlyph /> clears a quad.
			</Note>
		</Slide>
	</SlideDeck>
);
