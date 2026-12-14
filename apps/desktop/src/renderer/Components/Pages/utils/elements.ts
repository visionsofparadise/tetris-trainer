import { Children, isValidElement, type FC, type ReactElement, type ReactNode } from "react";

export const elementsOf = <P>(children: ReactNode): Array<ReactElement<P>> =>
	Children.toArray(children).filter((child): child is ReactElement<P> => isValidElement<P>(child));

export const elementsOfType = <P>(children: ReactNode, type: FC<P>): Array<ReactElement<P>> =>
	elementsOf<P>(children).filter((element) => element.type === type);
