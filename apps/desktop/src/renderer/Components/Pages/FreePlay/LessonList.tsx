import { JGlyph, LGlyph, SGlyph, TGlyph, ZGlyph } from "../../Board/Pieces/Glyphs";
import { LabelRow } from "../../UI/LabelRow";
import { ListRowButton } from "../UI/ListRow";
import { SidePanel } from "../UI/SidePanel";
import type { AppContext } from "../../../models/AppContext";
import type { FC } from "react";

interface LessonListProps {
	readonly context: AppContext;
}

export const LessonList: FC<LessonListProps> = ({ context }) => {
	const { navigate } = context.navigation;

	return (
		<SidePanel title="Lessons" className="gap-0 p-0">
			<div className="flex min-h-0 flex-1 flex-col gap-8 overflow-y-auto p-[22px]">
				<section className="flex flex-col gap-3" aria-label="Fundamentals">
					<LabelRow label="Fundamentals" className="px-0.5" />
					<ol className="flex flex-col gap-3">
						<ListRowButton
							number={1}
							title="Finesse"
							detail="The fewest key presses for every spot on an empty board."
							onClick={() => navigate("finesse/learn")}
						/>
					</ol>
				</section>
				<section className="flex flex-col gap-3" aria-label="Quads">
					<LabelRow label="Quads" className="px-0.5" />
					<ol className="flex flex-col gap-3">
						<ListRowButton
							number={2}
							title="9-0 stacking"
							detail="Stack flat beside one well in the right column and clear by quads."
							onClick={() => navigate("nine-zero/learn")}
						/>
						<ListRowButton
							number={3}
							title="6-3 stacking"
							detail="Stack a six-wide and a three-wide side around the seventh column and clear by quads."
							onClick={() => navigate("six-three/learn")}
						/>
					</ol>
				</section>
				<section className="flex flex-col gap-3" aria-label="Moves">
					<LabelRow label="Moves" className="px-0.5" />
					<ol className="flex flex-col gap-3">
						<ListRowButton
							number={4}
							title="T-spins"
							detail=<>
								Spin the <TGlyph /> into its slot for a single, double, mini or triple.
							</>
							onClick={() => navigate("t-spins/learn")}
						/>
						<ListRowButton
							number={5}
							title="Spins and kicks"
							detail=<>
								Kick <SGlyph />, <ZGlyph />, <LGlyph /> and <JGlyph /> into spots they cannot leave for mini
								spins.
							</>
							onClick={() => navigate("spins/learn")}
						/>
					</ol>
				</section>
				<section className="flex flex-col gap-3" aria-label="Openers">
					<LabelRow label="Openers" className="px-0.5" />
					<ol className="flex flex-col gap-3">
						<ListRowButton
							number={6}
							title="TKI-3"
							detail="A first-bag opener that ends in a T-spin double."
							onClick={() => navigate("tki-3/learn")}
						/>
						<ListRowButton
							number={7}
							title="TKI-3 mirrored"
							detail="TKI-3 built the other way round, with the slot on the right."
							onClick={() => navigate("tki-3-mirrored/learn")}
						/>
						<ListRowButton
							number={8}
							title="Pelican"
							detail="A first-bag platform opener that ends in a T-spin double."
							onClick={() => navigate("pelican/learn")}
						/>
						<ListRowButton
							number={9}
							title="Reliable TSD"
							detail="A first-bag T-spin double with its slot on the right."
							onClick={() => navigate("reliable-tsd/learn")}
						/>
						<ListRowButton
							number={10}
							title="Number One"
							detail="A first-bag platform opener that ends in an upright T-spin double."
							onClick={() => navigate("number-one/learn")}
						/>
						<ListRowButton
							number={11}
							title="PCO"
							detail="A first-bag shape and the next bag's fill for a perfect clear in four rows."
							onClick={() => navigate("pco/learn")}
						/>
					</ol>
				</section>
			</div>
		</SidePanel>
	);
};
