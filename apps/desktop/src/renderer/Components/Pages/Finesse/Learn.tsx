import { Mino } from "@tetris-trainer/game";
import { IGlyph, JGlyph, LGlyph, SGlyph, TGlyph, ZGlyph } from "../../Board/Pieces/Glyphs";
import { SlideDeck } from "../Slides/Deck";
import { Note } from "../Slides/Note";
import { FinesseSlide } from "./Slide";
import { at, minimal } from "./utils/demos";
import { With180, Without180 } from "./With180";
import type { AppContext } from "../../../models/AppContext";
import type { FC } from "react";

interface FinesseLearnProps {
	readonly context: AppContext;
}

export const FinesseLearn: FC<FinesseLearnProps> = ({ context }) => (
	<SlideDeck context={context}>
		<FinesseSlide
			title="Two steps"
			demos={[
				minimal(at(Mino.T, "spawn", 3)),
				minimal(at(Mino.T, "spawn", 0)),
				minimal(at(Mino.T, "spawn", 1)),
				minimal(at(Mino.T, "right", 2)),
			]}
			context={context}
		>
			<Note>Finesse is placing each piece with the fewest key presses.</Note>
			<Note>On an empty board every spot takes two steps at most, a turn and a move, then the drop.</Note>
			<Note>With a 180 key, no spot needs more than three presses.</Note>
		</FinesseSlide>
		<FinesseSlide
			title="DAS to the wall"
			demos={[minimal(at(Mino.T, "spawn", 0)), minimal(at(Mino.T, "spawn", 7))]}
			context={context}
		>
			<Note>Hold a move key past the DAS delay and the piece slides until the wall stops it.</Note>
			<Note>One DAS reaches the wall from anywhere.</Note>
		</FinesseSlide>
		<FinesseSlide title="Never three taps" demos={[minimal(at(Mino.T, "spawn", 6))]} context={context}>
			<Note>A flat piece one column off the wall is a DAS and a tap back.</Note>
			<Note>Three taps would cost one press more.</Note>
		</FinesseSlide>
		<FinesseSlide
			title="The gap rule"
			demos={[minimal(at(Mino.J, "right", 0)), minimal(at(Mino.J, "right", 1))]}
			context={context}
		>
			<Note>Turn first, then DAS, and the piece sits flush against the wall.</Note>
			<Note>DAS first, then turn away from the wall, and it stands off the wall, leaving a gap.</Note>
		</FinesseSlide>
		<FinesseSlide
			title="Rotate toward travel"
			demos={[
				{ target: at(Mino.S, "right", 0), route: [{ das: "moveLeft" }, { tap: "rotateCCW" }] },
				{ target: at(Mino.S, "right", 1), route: [{ das: "moveLeft" }, { tap: "rotateCW" }] },
			]}
			context={context}
		>
			<Note>
				After a DAS left, CCW keeps the <SGlyph /> against the wall.
			</Note>
		</FinesseSlide>
		<FinesseSlide
			title="Two verticals"
			demos={[minimal(at(Mino.S, "right", 3)), minimal(at(Mino.S, "right", 4))]}
			context={context}
		>
			<Note>
				<SGlyph />, <ZGlyph /> and <IGlyph /> stand up two ways.
			</Note>
			<Note>From spawn, CW stands the piece one column right of CCW.</Note>
		</FinesseSlide>
		<FinesseSlide
			title="One table"
			demos={[
				minimal(at(Mino.T, "left", 6)),
				minimal(at(Mino.J, "left", 6)),
				minimal(at(Mino.L, "left", 6)),
				minimal(at(Mino.T, "spawn", 6)),
				minimal(at(Mino.S, "spawn", 6)),
				minimal(at(Mino.Z, "spawn", 6)),
			]}
			context={context}
		>
			<Note>
				<JGlyph /> and <LGlyph /> take the <TGlyph />
				's keys for every spot.
			</Note>
			<Note>
				Flat <SGlyph /> and <ZGlyph /> take the flat <TGlyph />
				's keys.
			</Note>
		</FinesseSlide>
		<FinesseSlide
			title="South"
			demos={[minimal(at(Mino.T, "reverse", 3)), minimal(at(Mino.T, "reverse", 0))]}
			context={context}
		>
			<With180>
				<Note>Upside down is a 180, then the flat keys.</Note>
				<Note>Two turns in a row the same way also pass.</Note>
			</With180>
			<Without180>
				<Note>Upside down is two turns in a row the same way, then the flat keys.</Note>
			</Without180>
		</FinesseSlide>
		<FinesseSlide
			title="Ties"
			demos={[
				{ target: at(Mino.T, "spawn", 1), route: [{ tap: "moveLeft" }, { tap: "moveLeft" }] },
				{ target: at(Mino.T, "spawn", 1), route: [{ das: "moveLeft" }, { tap: "moveRight" }] },
			]}
			context={context}
		>
			<Note>Some spots have two shortest routes.</Note>
			<Note>Either passes: the judge counts presses, not one fixed order.</Note>
		</FinesseSlide>
	</SlideDeck>
);
