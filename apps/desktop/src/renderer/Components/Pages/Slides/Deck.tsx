import { Fragment, useEffect, useState, type FC, type ReactNode } from "react";
import { ArrowIcon, PreviousIcon } from "../../UI/Icons";
import { useLayout } from "../hooks/useLayout";
import { IconButton, PrimaryIconButton } from "../UI/IconButton";
import { ListRowButton } from "../UI/ListRow";
import { elementsOf } from "../utils/elements";
import type { AppContext } from "../../../models/AppContext";

const SLIDE_HINTS = ["← → to change slides"];

const SLIDE_STEPS: Partial<Record<string, number>> = { ArrowLeft: -1, ArrowRight: 1 };

interface DeckSlideProps {
	readonly title: ReactNode;
}

interface SlideDeckProps {
	readonly children: ReactNode;
	readonly context: AppContext;
}

export const SlideDeck: FC<SlideDeckProps> = ({ children, context }) => {
	const { board } = context;
	const slides = elementsOf<DeckSlideProps>(children);
	const [index, setIndex] = useState(0);
	const last = slides.length - 1;

	useEffect(() => board.resume(), [index, board]);

	useEffect(() => {
		const handleKeyDown = (event: KeyboardEvent) => {
			const step = SLIDE_STEPS[event.code];

			if (step === undefined) return;

			event.preventDefault();
			setIndex((current) => Math.min(last, Math.max(0, current + step)));
		};

		window.addEventListener("keydown", handleKeyDown);

		return () => window.removeEventListener("keydown", handleKeyDown);
	}, [last]);

	useLayout({ hints: SLIDE_HINTS }, context);

	return (
		<>
			<ol className="-mr-2 flex min-h-28 flex-1 flex-col gap-3 overflow-y-auto pr-2" aria-label="Slides">
				{slides.map((slide, slideIndex) => (
					<ListRowButton
						key={slideIndex}
						number={slideIndex + 1}
						title={slide.props.title}
						isCurrent={slideIndex === index}
						onClick={() => setIndex(slideIndex)}
					/>
				))}
			</ol>
			<div className="flex justify-between gap-2">
				<IconButton label="Previous slide" disabled={index === 0} onClick={() => setIndex(index - 1)}>
					<PreviousIcon size={22} />
				</IconButton>
				<PrimaryIconButton label="Next slide" disabled={index === last} onClick={() => setIndex(index + 1)}>
					<ArrowIcon size={22} />
				</PrimaryIconButton>
			</div>
			<Fragment key={index}>{slides[index]}</Fragment>
		</>
	);
};
