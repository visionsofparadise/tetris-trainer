import { placementCells } from "@tetris-trainer/game";
import { TGlyph } from "../../../Board/Pieces/Glyphs";
import { SlideDeck } from "../../Slides/Deck";
import { Note } from "../../Slides/Note";
import { Slide } from "../../Slides/Slide";
import {
	OVERHANG,
	DOUBLE_T,
	DOUBLE_BOARD,
	FILLED_CORNERS,
	tint,
	ghost,
	OPEN_CORNER,
	MINI_FILLED,
	MINI_OPEN,
	MINI_BOARD,
	MINI_T,
	GAP,
	SINGLE_BOARD,
	UNDER,
	TRIPLE_OVERHANG,
	TRIPLE_T,
	TRIPLE_BOARD,
} from "./utils/slides";
import type { AppContext } from "../../../../models/AppContext";
import type { FC } from "react";

interface TSpinsLearnProps {
	readonly context: AppContext;
}

export const TSpinsLearn: FC<TSpinsLearnProps> = ({ context }) => (
	<SlideDeck context={context}>
		<Slide title="The slot" board={[{ rows: DOUBLE_BOARD }]} marks={[DOUBLE_T]} context={context}>
			<Note aims={[OVERHANG]}>An overhang over a T-shaped hole makes a T-slot.</Note>
			<Note aims={[DOUBLE_T]}>
				The <TGlyph /> turns in under it for a T-spin double, which clears two lines and sends 4.
			</Note>
		</Slide>
		<Slide
			title="Corners"
			board={[{ rows: DOUBLE_BOARD }]}
			marks={[DOUBLE_T]}
			overlays={[tint(FILLED_CORNERS), ghost(OPEN_CORNER, "pink", null)]}
			context={context}
		>
			<Note aims={[FILLED_CORNERS]}>
				A T-spin needs 3 of the 4 cells diagonal to the <TGlyph />
				's centre filled.
			</Note>
			<Note aims={[DOUBLE_T]}>
				The turn must be the <TGlyph />
				's last move: dropping after it loses the spin.
			</Note>
		</Slide>
		<Slide
			title="Mini"
			board={[{ rows: MINI_BOARD }]}
			marks={[MINI_T]}
			overlays={[tint(MINI_FILLED), ghost(MINI_OPEN, "pink", null)]}
			context={context}
		>
			<Note aims={[MINI_FILLED]}>
				The spin is full when both corners on the <TGlyph />
				's pointed side are filled.
			</Note>
			<Note aims={[MINI_OPEN]}>With one of them open it is a mini, and a mini single sends 0.</Note>
		</Slide>
		<Slide
			title="Single"
			board={[{ rows: SINGLE_BOARD }]}
			marks={[DOUBLE_T]}
			overlays={[ghost(GAP, "pink", null)]}
			context={context}
		>
			<Note aims={[GAP]}>A gap in the slot's top row keeps that row from clearing.</Note>
			<Note aims={[DOUBLE_T]}>The same spin then clears one line, a T-spin single, which sends 2.</Note>
		</Slide>
		<Slide
			title="Triple"
			board={[{ rows: TRIPLE_BOARD }]}
			marks={[TRIPLE_T]}
			overlays={[ghost(placementCells(UNDER), "lime", "1"), ghost(placementCells(TRIPLE_T), "lime", "2")]}
			context={context}
		>
			<Note aims={[UNDER]}>
				Slide the <TGlyph /> in under the overhang.
			</Note>
			<Note aims={[TRIPLE_OVERHANG]}>
				The overhang blocks the earlier kicks, so the turn takes the last one, two rows down.
			</Note>
			<Note aims={[TRIPLE_T]}>That is a T-spin triple, which sends 6.</Note>
		</Slide>
	</SlideDeck>
);
