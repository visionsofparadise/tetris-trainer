import { Mino, type Piece } from "@tetris-trainer/game";
import { FINESSE_PIECES } from "./targets";
import type { FinesseStageId } from "./stages";

interface FinesseResult {
	readonly mino: Piece;
	readonly ok: boolean;
}

export interface FinesseRecord {
	readonly stage: FinesseStageId;
	readonly results: ReadonlyArray<FinesseResult>;
}

const STREAK = { cells: 20, reset: 40 } as const;

const WINDOWS = { keys: { size: 50, passes: 48 }, mixed: { size: 100, passes: 95 } } as const;

const LAST_PIECE: Piece = Mino.Z;

export const isPerPiece = (stage: FinesseStageId): boolean => stage === "cells" || stage === "keys";

const streakOf = (results: ReadonlyArray<FinesseResult>): number => {
	const misses = results.map((result, index) => (result.ok ? -1 : index));

	return results.length - Math.max(-1, ...misses) - 1;
};

const windowOf = (
	results: ReadonlyArray<FinesseResult>,
	size: number,
): { readonly passes: number; readonly size: number } => {
	const window = results.slice(-size);

	return { passes: window.filter((result) => result.ok).length, size: window.length };
};

const resultsOf = ({ results }: FinesseRecord, mino: Piece): ReadonlyArray<FinesseResult> =>
	results.filter((result) => result.mino === mino);

const isPiecePassed = (record: FinesseRecord, mino: Piece): boolean => {
	const results = resultsOf(record, mino);

	if (record.stage === "cells") return streakOf(results) >= STREAK.cells;

	const { passes, size } = windowOf(results, WINDOWS.keys.size);

	return size === WINDOWS.keys.size && passes >= WINDOWS.keys.passes;
};

export const currentPiece = (record: FinesseRecord): Piece =>
	FINESSE_PIECES.find((mino) => !isPiecePassed(record, mino)) ?? LAST_PIECE;

export const isFinessePassed = (record: FinesseRecord): boolean => {
	switch (record.stage) {
		case "cells":
		case "keys":
			return isPiecePassed(record, LAST_PIECE);
		case "mixed":
		case "gravity": {
			const { passes, size } = windowOf(record.results, WINDOWS.mixed.size);

			return size === WINDOWS.mixed.size && passes >= WINDOWS.mixed.passes;
		}
		case "reset":
			return streakOf(record.results) >= STREAK.reset;
	}
};

export const finesseProgress = (record: FinesseRecord): { readonly label: string; readonly value: string } => {
	const { stage, results } = record;

	if (stage === "reset") return { label: "Run", value: `${streakOf(results)} in a row` };

	if (!isPerPiece(stage)) {
		const { passes, size } = windowOf(results, WINDOWS.mixed.size);

		return { label: "Progress", value: `${passes} of the last ${size}` };
	}

	const mino = currentPiece(record);
	const label = `Progress · ${mino.toUpperCase()}`;

	if (stage === "cells") return { label, value: `${streakOf(resultsOf(record, mino))} in a row` };

	const { passes, size } = windowOf(resultsOf(record, mino), WINDOWS.keys.size);

	return { label, value: `${passes} of the last ${size}` };
};
