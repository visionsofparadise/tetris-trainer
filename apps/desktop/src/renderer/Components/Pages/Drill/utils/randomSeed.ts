const SEED_MODULUS = 2147483647;

export const randomSeed = (): number => 1 + Math.floor(Math.random() * (SEED_MODULUS - 1));
