// The worked example of this post: the 6 x 6 matrix and the 3 x 3 kernel from
// the post's original figure (conv-1-3.png, replaced by <SlidingWindow values />
// and now only in the git history), written the way they were written there,
// and the convolution of the two.

export const M_TEXT = [
  ['0.5', '1.0', '0.55', '0.12', '0.1', '1.0'],
  ['0.3', '0.34', '0.3', '0.99', '0', '0'],
  ['0', '0', '0.1', '0.05', '0.1', '1.0'],
  ['1.0', '0.1', '0.1', '0.3', '0.4', '0.43'],
  ['0', '1.0', '0.4', '0.4', '0.3', '0.33'],
  ['0.1', '0.1', '0.13', '0.44', '0.54', '0'],
];
export const M = M_TEXT.map((row) => row.map(Number));

export const K = [
  [1, 0, -1],
  [1, 0, -1],
  [1, 0, -1],
];

/** A number the way the figures print it: two decimals at most, a real minus sign. */
export const show = (n: number) => String(Math.round(n * 100) / 100).replace('-', '\u2212');

export const K_TEXT = K.map((row) => row.map(show));

/** Output size for a stride of 1: (6 - 3) / 1 + 1 = 4. */
export const OUT = M.length - K.length + 1;

/** C[i][j]: the window of M at row i, column j, times K cell by cell, added up. */
export const C = Array.from({ length: OUT }, (_, i) =>
  Array.from({ length: OUT }, (_, j) =>
    K.reduce((sum, row, v) => sum + row.reduce((s, k, w) => s + k * M[i + v][j + w], 0), 0),
  ),
);
