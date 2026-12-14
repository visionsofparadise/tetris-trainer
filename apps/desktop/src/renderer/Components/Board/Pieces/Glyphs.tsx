import { Mino } from "@tetris-trainer/game";
import { PieceGlyph } from "./Glyph";
import type { FC } from "react";

export const IGlyph: FC = () => <PieceGlyph mino={Mino.I} />;

export const JGlyph: FC = () => <PieceGlyph mino={Mino.J} />;

export const LGlyph: FC = () => <PieceGlyph mino={Mino.L} />;

export const OGlyph: FC = () => <PieceGlyph mino={Mino.O} />;

export const SGlyph: FC = () => <PieceGlyph mino={Mino.S} />;

export const TGlyph: FC = () => <PieceGlyph mino={Mino.T} />;

export const ZGlyph: FC = () => <PieceGlyph mino={Mino.Z} />;
