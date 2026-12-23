// The worked example of Part III: an image with three channels. As in the
// post's original figures, every channel holds the same 6 x 6 matrix (the one
// of Part I) and every slice of the kernel is the same 3 x 3 kernel, so each
// channel on its own gives Part I's result and the volume gives three times it.

export const CHANNEL_TEXT = [
  ['0.5', '1.0', '0.55', '0.12', '0.1', '1.0'],
  ['0.3', '0.34', '0.3', '0.99', '0', '0'],
  ['0', '0', '0.1', '0.05', '0.1', '1.0'],
  ['1.0', '0.1', '0.1', '0.3', '0.4', '0.43'],
  ['0', '1.0', '0.4', '0.4', '0.3', '0.33'],
  ['0.1', '0.1', '0.13', '0.44', '0.54', '0'],
];
const CHANNEL = CHANNEL_TEXT.map((row) => row.map(Number));

export const DEPTH = 3;
export const K = [
  [1, 0, -1],
  [1, 0, -1],
  [1, 0, -1],
];

/** A number the way the figures print it: two decimals at most, a real minus sign. */
export const show = (n: number) => String(Math.round(n * 100) / 100).replace('-', '\u2212');
export const K_TEXT = K.map((row) => row.map(show));

/** One channel convolved with one slice of the kernel, at window (i, j). */
export const perChannel = (i: number, j: number) =>
  K.reduce((sum, row, v) => sum + row.reduce((s, k, w) => s + k * CHANNEL[i + v][j + w], 0), 0);

/** The whole volume at window (i, j): the channels added up. */
export const volume = (i: number, j: number) => DEPTH * perChannel(i, j);

/** The smaller input of the im2col figures: the top left 4 x 4 of each channel. */
export const SMALL = 4;
export const SMALL_TEXT = CHANNEL_TEXT.slice(0, SMALL).map((row) => row.slice(0, SMALL));
/** Places a 3 x 3 window can sit along one side of it: (4 - 3) / 1 + 1 = 2. */
export const SMALL_OUT = SMALL - K.length + 1;
