import { JGlyph, LGlyph, SGlyph, TGlyph, ZGlyph } from "../../../../Board/Pieces/Glyphs";
import type { TargetStage } from "../../utils/targetDrill";

export const SPIN_STAGES: ReadonlyArray<TargetStage> = [
	{
		id: "s-z",
		title: "S/Z",
		goal: (
			<>
				Spin the <SGlyph /> or <ZGlyph /> into the spot each board offers. 10 in a row passes.
			</>
		),
		onMistake: "pause",
		families: ["s-z"],
		streak: 10,
	},
	{
		id: "l-j",
		title: "L/J",
		goal: (
			<>
				Spin the <LGlyph /> or <JGlyph /> into the spot each board offers. 10 in a row passes.
			</>
		),
		onMistake: "pause",
		families: ["l-j"],
		streak: 10,
	},
	{
		id: "mixed",
		title: "Mixed",
		goal: (
			<>
				<SGlyph />, <ZGlyph />, <LGlyph />, <JGlyph /> and <TGlyph /> spins mixed: score the spin each board offers.
				20 in a row passes.
			</>
		),
		onMistake: "pause",
		families: ["s-z", "l-j", "tsd", "mini"],
		streak: 20,
	},
];
