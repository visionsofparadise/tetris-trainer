import { Mino } from "@tetris-trainer/game";
import { JGlyph, LGlyph, SGlyph, TGlyph, ZGlyph, IGlyph } from "../../../Board/Pieces/Glyphs";
import { SlideDeck } from "../../Slides/Deck";
import { Note } from "../../Slides/Note";
import { Slide } from "../../Slides/Slide";
import { wellTint } from "../utils/overlays";
import { SPAWN_T, WELL_I, placed, SPAWN_BOX, NINE_ZERO_COUNT, countOf } from "../utils/slides";
import { NINE_ZERO_WELL, wellStage } from "../utils/stages";
import type { AppContext } from "../../../../models/AppContext";
import type { FC } from "react";

interface NineZeroLearnProps {
	readonly context: AppContext;
}

export const NineZeroLearn: FC<NineZeroLearnProps> = ({ context }) => (
	<SlideDeck context={context}>
		<Slide
			title="The right well"
			board={placed([
				[Mino.J, "spawn", 0, 0],
				[Mino.Z, "spawn", 2, 0],
				[Mino.T, "spawn", 5, 0],
				[Mino.T, "left", 7, 0],
				[Mino.S, "right", 0, 1],
				[Mino.O, "spawn", 4, 1],
				[Mino.Z, "spawn", 1, 2],
				[Mino.S, "spawn", 6, 2],
				[Mino.I, "spawn", 3, 3],
			])}
			marks={[WELL_I, SPAWN_T]}
			overlays={[wellTint(NINE_ZERO_WELL), { kind: "tint", cells: SPAWN_BOX, tone: "lime" }]}
			context={context}
		>
			<Note aims={[SPAWN_T]}>
				<JGlyph />, <LGlyph />, <SGlyph />, <TGlyph /> and <ZGlyph /> spawn in these three columns, closer to the
				left, so a well on the right means less travel.
			</Note>
			<Note aims={[WELL_I]}>
				Only the <IGlyph /> goes in the well, and here it clears four rows.
			</Note>
		</Slide>
		<Slide
			title="Count to 4"
			board={NINE_ZERO_COUNT}
			marks={[]}
			overlays={[wellTint(NINE_ZERO_WELL), countOf(NINE_ZERO_COUNT, wellStage("nine-zero"))]}
			context={context}
		>
			<Note aims={[]}>
				Count the complete rows above the well floor. At four, the <IGlyph /> clears a quad.
			</Note>
		</Slide>
	</SlideDeck>
);
