import { placementCells } from "@tetris-trainer/game";
import { SGlyph, ZGlyph, TGlyph } from "../../../Board/Pieces/Glyphs";
import { SlideDeck } from "../../Slides/Deck";
import { Note } from "../../Slides/Note";
import { Slide } from "../../Slides/Slide";
import {
	Z_BEFORE,
	PLAIN_TURN,
	Z_BOARD,
	start,
	ghost,
	FIRST_KICK,
	Z_SPIN,
	Z_POPPED,
	J_SPIN,
	J_BOARD,
	J_BEFORE,
} from "./utils/slides";
import type { AppContext } from "../../../../models/AppContext";
import type { FC } from "react";

interface SpinsLearnProps {
	readonly context: AppContext;
}

export const SpinsLearn: FC<SpinsLearnProps> = ({ context }) => (
	<SlideDeck context={context}>
		<Slide
			title="Kicks"
			board={[{ rows: Z_BOARD }]}
			marks={[]}
			overlays={[start, ghost(placementCells(PLAIN_TURN), "1", "pink")]}
			context={context}
		>
			<Note aims={[Z_BEFORE]}>
				A turn tries the plain rotation, then four kicks in a fixed order, and takes the first that fits.
			</Note>
			<Note aims={[PLAIN_TURN]}>Here the plain turn (1) hits the stack.</Note>
		</Slide>
		<Slide
			title="First kick"
			board={[{ rows: Z_BOARD }]}
			marks={[]}
			overlays={[start, ghost(placementCells(FIRST_KICK), "2", "pink")]}
			context={context}
		>
			<Note aims={[FIRST_KICK]}>The first kick (2) moves the turn one right, and it still hits the stack.</Note>
		</Slide>
		<Slide
			title="Second kick"
			board={[{ rows: Z_BOARD }]}
			marks={[Z_SPIN]}
			overlays={[start, ghost(placementCells(Z_SPIN), "3")]}
			context={context}
		>
			<Note aims={[Z_SPIN]}>The second kick (3) moves it one right and one down, and it fits.</Note>
		</Slide>
		<Slide
			title="Two uprights"
			board={[{ rows: Z_BOARD }]}
			marks={[Z_SPIN]}
			overlays={[start, ghost(placementCells(Z_SPIN), "CW"), ghost(placementCells(Z_POPPED), "CCW", "pink")]}
			context={context}
		>
			<Note aims={[Z_BEFORE]}>
				An upright <SGlyph /> or <ZGlyph /> fills the same cells stood up clockwise or counter-clockwise, and each
				kicks differently.
			</Note>
			<Note aims={[Z_SPIN]}>Stood up clockwise, a clockwise turn kicks it down into the slot.</Note>
			<Note aims={[Z_POPPED]}>Stood up counter-clockwise, either turn pops it up onto the stack.</Note>
			<Note aims={[]}>Spin the same way the piece was stood up.</Note>
		</Slide>
		<Slide
			title="Spins"
			board={[{ rows: J_BOARD }]}
			marks={[J_SPIN]}
			overlays={[ghost(J_BEFORE, "1"), ghost(placementCells(J_SPIN), "2")]}
			context={context}
		>
			<Note aims={[J_SPIN]}>
				Any piece that turns last into a spot it cannot leave, left, right or up, scores a spin.
			</Note>
			<Note aims={[]}>
				Spins by pieces other than the <TGlyph /> count as minis: no extra lines, but they keep back-to-back.
			</Note>
		</Slide>
	</SlideDeck>
);
