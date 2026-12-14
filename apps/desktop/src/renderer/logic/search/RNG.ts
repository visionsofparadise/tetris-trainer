const MODULUS = 2147483647;

const MULTIPLIER = 16807;

const MAX_FLOAT = 2147483646;

export class RNG {
	#value: number;

	constructor(seed: number) {
		this.#value = seed % MODULUS;

		if (this.#value <= 0) this.#value += MAX_FLOAT;
	}

	nextFloat(): number {
		this.#value = (MULTIPLIER * this.#value) % MODULUS;

		return (this.#value - 1) / MAX_FLOAT;
	}

	shuffleArray<T>(items: Array<T>): Array<T> {
		for (let index = items.length - 1; index > 0; index--) {
			const other = Math.floor(this.nextFloat() * (index + 1));
			const item = items[index] as T;

			items[index] = items[other] as T;
			items[other] = item;
		}

		return items;
	}
}
