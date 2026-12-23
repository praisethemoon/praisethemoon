import React from 'react';
import { Diagram, Grid } from '@/components/diagrams/parts';
import { K1, flat, show } from './example';

// Flattening the 3 x 3 kernel into a column of 9, row after row, the way
// K.reshape(n_ * m_) does in the post's code. Replaces im2col-filter.png,
// which listed the kernel column by column (1, 1, 1, 0, 0, 0, -1, -1, -1);
// that order does not line up with the rows of M'.

const BIG = 40;
const CELL = 34;
const KX = 200;
const CX = 430;
const CY = 40;
const KY = CY + (9 * CELL - 3 * BIG) / 2;
const MID = CY + (9 * CELL) / 2;

const FlattenKernel: React.FC = () => (
  <Diagram
    height={CY + 9 * CELL + 14}
    title="Flattening a kernel"
    desc="A 3 by 3 kernel K on the left, with rows 1, 0, minus 1 three times. An arrow labelled flatten points to a column of nine cells on the right. The column lists the kernel row after row: 1, 0, minus 1 from row 0, then 1, 0, minus 1 from row 1, then 1, 0, minus 1 from row 2."
    caption="The kernel written out row after row as one column of nine: the same order the windows were written in."
  >
    {(arrow) => (
      <>
        <text className="dg-cap" x={KX} y={KY - 12}>
          K · 3 × 3
        </text>
        <Grid x={KX} y={KY} rows={3} cols={3} cell={BIG} values={K1.map((row) => row.map(show))} />
        {[0, 1, 2].map((r) => (
          <text key={r} className="dg-small" x={KX - 12} y={KY + (r + 0.5) * BIG + 4} textAnchor="end">
            row {r}
          </text>
        ))}

        <path className="dg-arrow" d={`M${KX + 3 * BIG + 16} ${MID}H${CX - 14}`} markerEnd={arrow} />
        <text className="dg-small" x={(KX + 3 * BIG + CX) / 2} y={MID - 10} textAnchor="middle">
          flatten
        </text>

        <text className="dg-cap" x={CX} y={CY - 12}>
          K · 9 × 1
        </text>
        <Grid x={CX} y={CY} rows={9} cols={1} cell={CELL} values={flat(K1).map((k) => [show(k)])} />
        {[0, 1, 2].map((r) => {
          const top = CY + r * 3 * CELL;
          return (
            <g key={r}>
              {r > 0 && <path className="dg-arrow" d={`M${CX} ${top}h${CELL}`} />}
              <path className="dg-arrow" d={`M${CX + CELL + 10} ${top + 5}h6v${3 * CELL - 10}h-6`} />
              <text className="dg-small" x={CX + CELL + 26} y={top + 1.5 * CELL + 4}>
                row {r}
              </text>
            </g>
          );
        })}
      </>
    )}
  </Diagram>
);

export default FlattenKernel;
