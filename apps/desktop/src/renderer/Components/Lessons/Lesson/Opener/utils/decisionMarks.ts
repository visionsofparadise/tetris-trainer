import { placementCells } from "@tetris-trainer/game";
import type { Decision } from "./planner";
import type { BoardMark } from "../../../../Board/PlayArea";

export const NO_MARKS: ReadonlyArray<BoardMark> = [];

export const decisionMarks = (decision: Decision | undefined): ReadonlyArray<BoardMark> =>
	decision?.kind === "place" ? [{ cells: placementCells(decision.position.placement), tone: "target" }] : NO_MARKS;
