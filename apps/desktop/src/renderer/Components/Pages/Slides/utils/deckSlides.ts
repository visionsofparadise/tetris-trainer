import { elementsOfType } from "../../utils/elements";
import { SlideDeck } from "../Deck";
import { Note } from "../Note";
import { Slide } from "../Slide";
import type { BoardSlide } from "../models/BoardSlide";
import type { ReactNode } from "react";

export const deckSlides = (learn: ReactNode): Array<BoardSlide> =>
	elementsOfType(learn, SlideDeck)
		.flatMap((deck) => elementsOfType(deck.props.children, Slide))
		.map(({ props: { title, board, marks, queue, overlays, children } }) => ({
			title,
			board,
			marks,
			queue,
			overlays,
			notes: elementsOfType(children, Note).map((note) => ({
				text: note.props.children,
				aims: note.props.aims ?? [],
			})),
		}));
