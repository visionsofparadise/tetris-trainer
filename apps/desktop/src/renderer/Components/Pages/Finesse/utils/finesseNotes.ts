import { Note } from "../../Slides/Note";
import { elementsOfType } from "../../utils/elements";
import { With180, Without180 } from "../With180";
import type { ReactNode } from "react";

const noteTexts = (children: ReactNode): Array<ReactNode> =>
	elementsOfType(children, Note).map((note) => note.props.children);

export const finesseNotes = (children: ReactNode, allow180: boolean): Array<ReactNode> => [
	...noteTexts(children),
	...elementsOfType(children, allow180 ? With180 : Without180).flatMap((group) => noteTexts(group.props.children)),
];
