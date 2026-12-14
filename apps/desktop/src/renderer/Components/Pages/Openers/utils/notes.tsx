import { TGlyph } from "../../../Board/Pieces/Glyphs";
import type { ReactNode } from "react";

type Turn = "clockwise" | "counterclockwise";

type Side = "left" | "right";

export const WAIT_IN_HOLD =
	"A piece that comes before the pieces it needs waits in hold. A swap brings it back once its support is in.";

export const slotSpin = (turn: Turn, side: Side): ReactNode => (
	<>
		The slot is three wide and two deep. Spin the <TGlyph /> in: turn it {turn}, move it {side} of the slot, soft
		drop, then turn it {turn} again.
	</>
);
