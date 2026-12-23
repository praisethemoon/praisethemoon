import React from 'react';
import { Diagram, Grid } from '@/components/diagrams/parts';
import { IM_TEXT, K1, K2, OUT, WINDOWS, dot, flat, show } from './example';

// The convolution as one matrix product: M' (the windows as rows) times the
// flattened kernel gives one number per window.
//
//   <DotProduct />             one kernel: a column of 9 results, reshaped to
//                              the 3 x 3 output (replaces
//                              conv-im2col-1-filter-1024x488.png)
//   <DotProduct filters={2} /> two kernels side by side as the columns of K:
//                              two columns of results (replaces
//                              conv-im2col-1-filter1-1024x488.png)
//
// The original pictures left the result empty; the numbers here are worked
// out from the example in example.ts.

const CELL = 34;
const WIDE = 46;
const GAP = 44;
const Y = 40;
const BOTTOM = Y + WINDOWS * CELL;
const MID = Y + (WINDOWS * CELL) / 2 + 5;

const DotProduct: React.FC<{ filters?: 1 | 2 }> = ({ filters = 1 }) => {
  const kernels = filters === 2 ? [K1, K2] : [K1];
  const results = kernels.map(dot);
  const n = kernels.length;

  const total = 9 * CELL + GAP + n * CELL + GAP + n * WIDE + (n === 1 ? 80 + OUT * WIDE : 0);
  const PX = Math.round((760 - total) / 2);
  const KX = PX + 9 * CELL + GAP;
  const CX = KX + n * CELL + GAP;
  const RX = CX + WIDE + 80;
  const RY = Y + ((WINDOWS - OUT) * CELL) / 2;

  const size = (x: number, text: string) => (
    <text className="dg-small" x={x} y={BOTTOM + 18} textAnchor="middle">
      {text}
    </text>
  );

  return (
    <Diagram
      height={BOTTOM + 30}
      title={n === 1 ? 'The convolution as a matrix product' : 'Two kernels in one product'}
      desc={
        n === 1
          ? `The 9 by 9 matrix M prime, whose rows are the nine windows, is multiplied by the flattened kernel K, a column of nine: 1, 0, minus 1, three times. The result C is a column of nine numbers, one per window: ${results[0].map(show).join(', ')}. The first, ${show(results[0][0])}, is the first row of M prime times K. An arrow labelled reshape turns the column into the 3 by 3 output, filled row by row.`
          : `The same 9 by 9 matrix M prime is multiplied by a matrix K with nine rows and two columns. Each column is one flattened kernel: the first is 1, 0, minus 1 three times, the second is minus 1, minus 1, minus 1, then 0, 0, 0, then 1, 1, 1. The result C has nine rows and two columns, one column per kernel. The first column is ${results[0].map(show).join(', ')}. The second is ${results[1].map(show).join(', ')}.`
      }
      caption={
        n === 1
          ? 'Each row of M′ times the flattened kernel gives one number. Nine rows give nine numbers, and reshaping them gives the 3 × 3 output.'
          : 'Each kernel is one more column of K, and gives one more column of C. M′ is built once and used for all of them.'
      }
    >
      {(arrow) => (
        <>
          <text className="dg-cap" x={PX} y={Y - 12}>
            M′
          </text>
          {n === 1 && <rect className="dg-used dg-soft" x={PX} y={Y} width={9 * CELL} height={CELL} />}
          <Grid x={PX} y={Y} rows={WINDOWS} cols={9} cell={CELL} values={IM_TEXT} />
          {n === 1 && <rect className="dg-box dg-heavy" x={PX} y={Y} width={9 * CELL} height={CELL} />}
          {size(PX + (9 * CELL) / 2, '9 × 9')}

          <text className="dg-text" x={KX - GAP / 2} y={MID} textAnchor="middle">
            ·
          </text>

          <text className="dg-cap" x={KX} y={Y - 12}>
            K
          </text>
          <Grid
            x={KX}
            y={Y}
            rows={WINDOWS}
            cols={n}
            cell={CELL}
            values={Array.from({ length: WINDOWS }, (_, r) => kernels.map((k) => show(flat(k)[r])))}
          />
          {size(KX + (n * CELL) / 2, `9 × ${n}`)}

          <text className="dg-text" x={CX - GAP / 2} y={MID} textAnchor="middle">
            =
          </text>

          <text className="dg-cap" x={CX} y={Y - 12}>
            C
          </text>
          {n === 1 && <rect className="dg-kept" x={CX} y={Y} width={WIDE} height={CELL} />}
          <Grid
            x={CX}
            y={Y}
            rows={WINDOWS}
            cols={n}
            cell={CELL}
            cellW={WIDE}
            values={Array.from({ length: WINDOWS }, (_, r) => results.map((column) => show(column[r])))}
            classFor={(r) => (n === 1 && r === 0 ? 'dg-on-ink' : 'dg-ink')}
          />
          {size(CX + (n * WIDE) / 2, `9 × ${n}`)}

          {n === 1 && (
            <>
              <path className="dg-arrow" d={`M${CX + WIDE + 12} ${MID - 5}H${RX - 12}`} markerEnd={arrow} />
              <text className="dg-small" x={CX + WIDE + 40} y={MID - 15} textAnchor="middle">
                reshape
              </text>
              <text className="dg-cap" x={RX} y={RY - 12}>
                C
              </text>
              <rect className="dg-kept" x={RX} y={RY} width={WIDE} height={CELL} />
              <Grid
                x={RX}
                y={RY}
                rows={OUT}
                cols={OUT}
                cell={CELL}
                cellW={WIDE}
                values={Array.from({ length: OUT }, (_, r) => results[0].slice(r * OUT, (r + 1) * OUT).map(show))}
                classFor={(r, c) => (r === 0 && c === 0 ? 'dg-on-ink' : 'dg-ink')}
              />
              <text className="dg-small" x={RX + (OUT * WIDE) / 2} y={RY + OUT * CELL + 18} textAnchor="middle">
                3 × 3
              </text>
            </>
          )}
        </>
      )}
    </Diagram>
  );
};

export default DotProduct;
