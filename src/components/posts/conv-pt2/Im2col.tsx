import React from 'react';
import { Diagram, Grid, useStepper } from '@/components/diagrams/parts';
import { IM_TEXT, KSIZE, M_TEXT, OUT, SIZE, WINDOWS } from './example';

// im2col, one window at a time: each 3 x 3 window of the 5 x 5 matrix M is
// written out as one row of a new matrix M'. Nine windows, nine numbers each,
// so M' is 9 x 9. Replaces giphy-1.gif.

const CELL = 34;
const MX = 87;
const PX = MX + SIZE * CELL + 110;
const PY = 40;
const MY = PY + ((WINDOWS - SIZE) * CELL) / 2;

const Im2col: React.FC = () => {
  const { step, controls } = useStepper(
    WINDOWS,
    (at) => `window ${at + 1} of ${WINDOWS} becomes row ${at} of M′`,
    'Step through the windows',
  );
  const i = Math.floor(step / OUT);
  const j = step % OUT;
  const rowY = PY + step * CELL;

  return (
    <Diagram
      height={PY + WINDOWS * CELL + 14}
      title="im2col: every window becomes a row"
      desc={`A 5 by 5 matrix M on the left and a 9 by 9 matrix M prime on the right. A 3 by 3 window slides over M, three places across and three down, nine windows in all. Each window is written out row by row as one row of M prime. The first window holds 0.5, 1.0, 0.55, then 0.3, 0.34, 0.3, then 0, 0, 0.1, and that is the first row of M prime. The second row is ${IM_TEXT[1].join(', ')}. Neighbouring windows overlap, so most numbers of M appear in M prime several times.`}
      caption="Each window of M, read row by row, becomes one row of M′. Nine windows of nine numbers each: M′ is 9 × 9, and most numbers are in it more than once."
      controls={controls}
    >
      {(arrow) => (
        <>
          <text className="dg-cap" x={MX} y={MY - 12}>
            M · 5 × 5
          </text>
          <rect
            className="dg-used dg-soft dg-move"
            x={MX}
            y={MY}
            width={KSIZE * CELL}
            height={KSIZE * CELL}
            style={{ transform: `translate(${j * CELL}px, ${i * CELL}px)` }}
          />
          <Grid x={MX} y={MY} rows={SIZE} cols={SIZE} cell={CELL} values={M_TEXT} />
          <rect
            className="dg-box dg-heavy dg-move"
            x={MX}
            y={MY}
            width={KSIZE * CELL}
            height={KSIZE * CELL}
            style={{ transform: `translate(${j * CELL}px, ${i * CELL}px)` }}
          />

          <path
            className="dg-arrow"
            d={`M${MX + SIZE * CELL + 10} ${MY + (SIZE * CELL) / 2}L${PX - 10} ${rowY + CELL / 2}`}
            markerEnd={arrow}
          />

          <text className="dg-cap" x={PX} y={PY - 12}>
            M′ · 9 × 9
          </text>
          <rect className="dg-used dg-soft" x={PX} y={rowY} width={KSIZE * KSIZE * CELL} height={CELL} />
          <Grid
            x={PX}
            y={PY}
            rows={WINDOWS}
            cols={KSIZE * KSIZE}
            cell={CELL}
            values={IM_TEXT.map((row, r) => (r <= step ? row : row.map(() => null)))}
          />
          <rect className="dg-box dg-heavy" x={PX} y={rowY} width={KSIZE * KSIZE * CELL} height={CELL} />
        </>
      )}
    </Diagram>
  );
};

export default Im2col;
