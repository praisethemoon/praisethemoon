// The worked example of Part II: the 5 x 5 matrix of the post's original
// figures (the top left of Part I's matrix), its nine 3 x 3 windows laid out
// as rows (im2col), and two flattened kernels.
//
// Flattening goes row by row, as numpy's reshape does in the post's code:
// K.reshape(n_ * m_) turns [[1, 0, -1], [1, 0, -1], [1, 0, -1]] into
// 1, 0, -1, 1, 0, -1, 1, 0, -1. The window rows are laid out the same way, so
// entry k of a row meets entry k of the kernel.

export const M_TEXT = [
  ['0.5', '1.0', '0.55', '0.12', '0.1'],
  ['0.3', '0.34', '0.3', '0.99', '0'],
  ['0', '0', '0.1', '0.05', '0.1'],
  ['1.0', '0.1', '0.1', '0.3', '0.4'],
  ['0', '1.0', '0.4', '0.4', '0.3'],
];

export const SIZE = 5;
export const KSIZE = 3;
/** Places the window can sit along one side: (5 - 3) / 1 + 1 = 3. */
export const OUT = SIZE - KSIZE + 1;
/** Number of windows, and so of rows in the im2col matrix. */
export const WINDOWS = OUT * OUT;

/** A number the way the figures print it: two decimals at most, a real minus sign. */
export const show = (n: number) => String(Math.round(n * 100) / 100).replace('-', '\u2212');

/** M' : row p is window p of M, flattened row by row. */
export const IM_TEXT = Array.from({ length: WINDOWS }, (_, p) => {
  const i = Math.floor(p / OUT);
  const j = p % OUT;
  return Array.from({ length: KSIZE * KSIZE }, (_, k) => M_TEXT[i + Math.floor(k / KSIZE)][j + (k % KSIZE)]);
});
const IM = IM_TEXT.map((row) => row.map(Number));

/** The two kernels of the post's notebooks: vertical edges, horizontal edges. */
export const K1 = [
  [1, 0, -1],
  [1, 0, -1],
  [1, 0, -1],
];
export const K2 = [
  [-1, -1, -1],
  [0, 0, 0],
  [1, 1, 1],
];
export const flat = (k: number[][]) => k.flat();

/** M' times a flattened kernel: one number per window. */
export const dot = (k: number[][]) => IM.map((row) => row.reduce((sum, value, n) => sum + value * flat(k)[n], 0));
