import { useEffect } from "react";

export const useAutoDeal = (isWaiting: boolean, round: number, onDeal: () => void, delayMs: number): void => {
	useEffect(() => {
		if (!isWaiting) return;

		const timeout = setTimeout(onDeal, delayMs);

		return () => clearTimeout(timeout);
	}, [isWaiting, round, onDeal, delayMs]);
};
