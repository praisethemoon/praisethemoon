import React from 'react';
import { Diagram, Grid, useStepper } from '@/components/diagrams/parts';
import { C, K, K_TEXT, M_TEXT, OUT, show } from './example';

// The kernel sliding over the matrix, one window at a time: along a row, then
// down to the next, from the top left to the bottom right. Each window gives
// one cell of the output. The reader steps through it or lets it play.
//
//   <SlidingWindow />          only the movement (replaces conv-1.gif)
//   <SlidingWindow values />   with the numbers of the post's example and the
//                              sum behind each output cell (replaces
//                              conv-1-3.png and conv-1-31-1024x395.png)

const CELL = 42;
const MX = 47;
const MY = 40;
const KX = MX + 6 * CELL + 60;
const KY = MY + (6 * CELL - 3 * CELL) / 2;
const CX = KX + 3 * CELL + 60;
const CY = MY + (6 * CELL - OUT * CELL) / 2;
const MID = MY + 3 * CELL + 5;
const SUM_Y = MY + 6 * CELL + 36;
const LAST = OUT * OUT - 1;

const OUTPUT_IN_WORDS = C.map((row) => row.map(show).join(', ')).join('; ');

const SlidingWindow: React.FC<{ values?: boolean }> = ({ values = false }) => {
  const { step, controls } = useStepper(
    LAST + 1,
    (at) => `window ${at + 1} of ${LAST + 1} · row ${Math.floor(at / OUT)}, column ${at % OUT}`,
    'Step through the windows',
  );

  const i = Math.floor(step / OUT);
  const j = step % OUT;
  const done = (r: number, c: number) => r * OUT + c < step;
  const current = (r: number, c: number) => r === i && c === j;

  // The sum behind the current output cell, one line per row of the kernel.
  const lines = K.map((row, v) => row.map((k, w) => `${M_TEXT[i + v][j + w]}×${k < 0 ? `(${show(k)})` : k}`).join(' + '));

  return (
    <Diagram
      height={values ? SUM_Y + 54 : MY + 6 * CELL + 14}
      title={values ? 'The convolution, one window at a time' : 'The kernel slides over the matrix'}
      desc={
        values
          ? `A 6 by 6 matrix M of numbers, a 3 by 3 kernel K whose columns are 1, 0 and minus 1, and a 4 by 4 output C. The kernel covers a 3 by 3 window of M. The first window, at the top left, holds 0.5, 1.0, 0.55, then 0.3, 0.34, 0.3, then 0, 0, 0.1. Each number is multiplied by the kernel's number in the same place and the nine results are added: that gives ${show(C[0][0])}, the top left cell of C. Moving the window one column at a time, row after row, fills all 16 cells. Row by row, C is: ${OUTPUT_IN_WORDS}.`
          : 'A 6 by 6 matrix M, a 3 by 3 kernel K, and a 4 by 4 output C. The kernel covers a 3 by 3 window of M, starting at the top left. The window moves one column to the right at a time, then down one row and back to the left edge, until it reaches the bottom right. Each place the window sits gives one cell of C, in the same order, so C has 4 rows and 4 columns.'
      }
      caption={
        values
          ? 'Multiply each number in the window by the kernel’s number in the same place, and add the nine results. That sum is one cell of the output.'
          : 'Each place the window can sit gives one cell of the output: 4 places across and 4 down, so the output is 4 × 4.'
      }
      controls={controls}
    >
      {() => (
        <>
          {/* The matrix, with the window the kernel covers right now. */}
          <text className="dg-cap" x={MX} y={MY - 12}>
            MATRIX M
          </text>
          <rect
            className="dg-used dg-soft dg-move"
            x={MX}
            y={MY}
            width={3 * CELL}
            height={3 * CELL}
            style={{ transform: `translate(${j * CELL}px, ${i * CELL}px)` }}
          />
          <Grid x={MX} y={MY} rows={6} cols={6} cell={CELL} values={values ? M_TEXT : undefined} />
          <rect
            className="dg-box dg-heavy dg-move"
            x={MX}
            y={MY}
            width={3 * CELL}
            height={3 * CELL}
            style={{ transform: `translate(${j * CELL}px, ${i * CELL}px)` }}
          />

          <text className="dg-text" x={MX + 6 * CELL + 30} y={MID} textAnchor="middle">
            ∗
          </text>

          <text className="dg-cap" x={KX} y={KY - 12}>
            KERNEL K
          </text>
          <Grid x={KX} y={KY} rows={3} cols={3} cell={CELL} values={values ? K_TEXT : undefined} />

          <text className="dg-text" x={KX + 3 * CELL + 30} y={MID} textAnchor="middle">
            =
          </text>

          {/* The output: cells already worked out, and the one this window gives. */}
          <text className="dg-cap" x={CX} y={CY - 12}>
            OUTPUT C
          </text>
          {!values &&
            C.map((row, r) =>
              row.map(
                (_, c) =>
                  done(r, c) && (
                    <rect key={`${r},${c}`} className="dg-used" x={CX + c * CELL} y={CY + r * CELL} width={CELL} height={CELL} />
                  ),
              ),
            )}
          <rect className="dg-kept" x={CX + j * CELL} y={CY + i * CELL} width={CELL} height={CELL} />
          <Grid
            x={CX}
            y={CY}
            rows={OUT}
            cols={OUT}
            cell={CELL}
            values={values ? C.map((row, r) => row.map((n, c) => (done(r, c) || current(r, c) ? show(n) : null))) : undefined}
            classFor={(r, c) => (current(r, c) ? 'dg-on-ink' : 'dg-ink')}
          />

          {values && (
            <>
              <text className="dg-text" x={246} y={SUM_Y} textAnchor="end">
                {`C[${i}][${j}] =`}
              </text>
              {lines.map((line, v) => (
                <text key={v} className="dg-text" x={v === 0 ? 258 : 242.4} y={SUM_Y + v * 20}>
                  {v === 0 ? line : `+ ${line}`}
                  {v === 2 && (
                    <tspan className="dg-strong">{` = ${show(C[i][j])}`}</tspan>
                  )}
                </text>
              ))}
            </>
          )}
        </>
      )}
    </Diagram>
  );
};

export default SlidingWindow;
