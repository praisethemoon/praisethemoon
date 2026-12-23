// The toy filter of the post: 10 bits, and the made-up hashes the post gives
// for each word (its "hash" blocks and tables).

export const HASH = {
  hi: [1, 0, 0, 1, 0, 1, 0, 0, 1, 0],
  hello: [0, 1, 0, 1, 0, 1, 0, 0, 1, 0],
  hey: [0, 0, 1, 1, 0, 1, 0, 0, 1, 0],
  'sup!': [0, 0, 1, 0, 0, 0, 0, 0, 1, 0],
  "what's up?": [0, 0, 0, 0, 0, 0, 0, 1, 0, 1],
} as const;

export const BITS = 10;
export const EMPTY = Array.from({ length: BITS }, () => 0);

/** Inserting a word sets every bit that is hot in its hash. */
export const insert = (filter: readonly number[], hash: readonly number[]) => filter.map((bit, i) => bit | hash[i]);

/** The filter after "hi", "hello" and "hey". */
export const FULL = [HASH.hi, HASH.hello, HASH.hey].reduce<number[]>(insert, EMPTY);
