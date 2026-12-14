import type { NoteAnchor } from "../../../models/Board";
import type { Block, Placement } from "@tetris-trainer/game";
import type { FC, ReactNode } from "react";

export type NoteAim = Placement | NoteAnchor | ReadonlyArray<Block>;

export interface NoteProps {
	readonly aims?: ReadonlyArray<NoteAim>;
	readonly children: ReactNode;
}

export const Note: FC<NoteProps> = () => null;
