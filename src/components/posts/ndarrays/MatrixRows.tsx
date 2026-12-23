import React from 'react';
import { Diagram, Grid } from '@/components/diagrams/parts';

// A matrix built as an array of arrays: a table with one cell per row, each
// cell pointing to a separate array that holds that row. Replaces
// matrix-as-arrayxarray.png.

const CELL = 40;
const TX = 190; // the table of rows
const RX = 330; // the row arrays
const GAP = 50;
const LAST_X = RX + 4 * CELL + GAP;
const Y = 40;
const STEP = 62; // row arrays stand apart: they are separate blocks
const rowY = (r: number) => Y + r * STEP + (r === 3 ? 30 : 0);
const cellY = (r: number) => Y + 11 + r * CELL + (r === 3 ? 50 : 0);
const ROWS = ['0', '1', '2', 'n−1'];

const MatrixRows: React.FC = () => (
  <Diagram
    height={rowY(3) + CELL + 14}
    title="A matrix as an array of arrays"
    desc="On the left, a column of cells, one per row of the matrix, numbered 0, 1, 2 and so on to n minus 1. An arrow goes from each cell to a separate row of boxes on the right, which holds that row's m elements, numbered 0 to m minus 1. The rows on the right stand apart from each other."
    caption="Fig. 5: Each row of the matrix is actually an array (i.e pointer to another memory bloc)"
  >
    {(arrow) => (
      <>
        {['0', '1', '2', '3'].map((label, i) => (
          <text key={label} className="dg-small" x={RX + (i + 0.5) * CELL} y={Y - 12} textAnchor="middle">
            {label}
          </text>
        ))}
        <text className="dg-small" x={LAST_X + CELL / 2} y={Y - 12} textAnchor="middle">
          m−1
        </text>

        <Grid x={TX} y={cellY(0)} rows={3} cols={1} cell={CELL} />
        <Grid x={TX} y={cellY(3)} rows={1} cols={1} cell={CELL} />
        <text className="dg-text" x={TX + CELL / 2} y={cellY(3) - 19} textAnchor="middle">
          ⋮
        </text>
        <text className="dg-text" x={RX + 2 * CELL} y={rowY(3) - 12} textAnchor="middle">
          ⋮
        </text>

        {ROWS.map((label, r) => (
          <g key={label}>
            <text className="dg-small" x={TX - 14} y={cellY(r) + CELL / 2 + 4} textAnchor="end">
              {label}
            </text>
            <Grid x={RX} y={rowY(r)} rows={1} cols={4} cell={CELL} />
            <text className="dg-text" x={RX + 4 * CELL + GAP / 2} y={rowY(r) + CELL / 2 + 4} textAnchor="middle">
              …
            </text>
            <Grid x={LAST_X} y={rowY(r)} rows={1} cols={1} cell={CELL} />
            <circle className="dg-kept" cx={TX + CELL / 2} cy={cellY(r) + CELL / 2} r={3} />
            <path
              className="dg-arrow"
              d={`M${TX + CELL / 2} ${cellY(r) + CELL / 2}L${RX - 10} ${rowY(r) + CELL / 2}`}
              markerEnd={arrow}
            />
          </g>
        ))}
      </>
    )}
  </Diagram>
);

export default MatrixRows;
