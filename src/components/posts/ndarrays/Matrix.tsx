import React from 'react';
import { Diagram, Grid } from '@/components/diagrams/parts';

// A matrix of n rows and m columns, with its row and column numbers.
// Replaces matrix.png.

const CELL = 40;
const X = 290;
const Y = 34;
const GAP = 50;
const LAST_X = X + 4 * CELL + GAP;
const LAST_Y = Y + 3 * CELL + GAP;

const Matrix: React.FC = () => (
  <Diagram
    height={LAST_Y + CELL + 14}
    title="A matrix"
    desc="A grid of boxes. The columns are numbered 0, 1, 2, 3 and so on up to m minus 1 along the top. The rows are numbered 0, 1, 2 and so on up to n minus 1 down the left side. Dots stand for the rows and columns left out."
    caption={
      <>
        Fig. 4: Matrix of n rows and m columns, M ∈ ℝ<sup>n,m</sup> and M<sub>i,j</sub> = M[i][j]
      </>
    }
  >
    {() => (
      <>
        <Grid x={X} y={Y} rows={3} cols={4} cell={CELL} />
        <Grid x={LAST_X} y={Y} rows={3} cols={1} cell={CELL} />
        <Grid x={X} y={LAST_Y} rows={1} cols={4} cell={CELL} />
        <Grid x={LAST_X} y={LAST_Y} rows={1} cols={1} cell={CELL} />

        {['0', '1', '2', '3'].map((label, i) => (
          <text key={label} className="dg-small" x={X + (i + 0.5) * CELL} y={Y - 12} textAnchor="middle">
            {label}
          </text>
        ))}
        <text className="dg-small" x={LAST_X + CELL / 2} y={Y - 12} textAnchor="middle">
          m−1
        </text>
        {['0', '1', '2'].map((label, i) => (
          <text key={label} className="dg-small" x={X - 14} y={Y + (i + 0.5) * CELL + 4} textAnchor="end">
            {label}
          </text>
        ))}
        <text className="dg-small" x={X - 14} y={LAST_Y + CELL / 2 + 4} textAnchor="end">
          n−1
        </text>

        {[Y + 1.5 * CELL, LAST_Y + CELL / 2].map((y) => (
          <text key={y} className="dg-text" x={X + 4 * CELL + GAP / 2} y={y + 4} textAnchor="middle">
            …
          </text>
        ))}
        {[X + 2 * CELL, LAST_X + CELL / 2].map((x) => (
          <text key={x} className="dg-text" x={x} y={Y + 3 * CELL + GAP / 2 + 5} textAnchor="middle">
            ⋮
          </text>
        ))}
      </>
    )}
  </Diagram>
);

export default Matrix;
