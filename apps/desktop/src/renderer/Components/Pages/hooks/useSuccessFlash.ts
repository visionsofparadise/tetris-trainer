import { useEffect } from "react";
import type { AppContext } from "../../../models/AppContext";

export const useSuccessFlash = (clears: number, context: AppContext): void => {
	const { board } = context;

	useEffect(() => {
		if (clears > 0) board.flash();
	}, [board, clears]);
};
