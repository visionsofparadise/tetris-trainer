import { placementCells } from "@tetris-trainer/game";
import type { Decision } from "../Components/Lessons/Lesson/Opener/utils/planner";
import type { BoardMark } from "../models/BoardMark";

export const NO_MARKS: ReadonlyArray<BoardMark> = [];

export const decisionMarks = (decision: Decision | undefined): ReadonlyArray<BoardMark> =>
	decision?.kind === "place" ? [{ cells: placementCells(decision.position.placement), tone: "target" }] : NO_MARKS;
