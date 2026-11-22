export const pick = <T>(items: ReadonlyArray<T>, fraction: number): T => {
	const item = items[Math.floor(fraction * items.length)];

	if (item === undefined) throw new Error("Nothing to pick from");

	return item;
};
