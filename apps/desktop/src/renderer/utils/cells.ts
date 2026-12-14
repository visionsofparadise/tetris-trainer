import type { Block } from "@tetris-trainer/game";

export const leftmost = (blocks: ReadonlyArray<Block>): number => Math.min(...blocks.map(([x]) => x));

export const lowest = (blocks: ReadonlyArray<Block>): number => Math.min(...blocks.map(([, y]) => y));

export const cellsKey = (cells: ReadonlyArray<Block>): string =>
	cells
		.map(([x, y]) => `${x},${y}`)
		.sort()
		.join(" ");
