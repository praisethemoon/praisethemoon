import React from 'react';
import { Diagram, Grid } from '@/components/diagrams/parts';

// A vector of n numbers: boxes in a row, numbered 0 to n - 1. Replaces vector1.png.

const CELL = 44;
const X = 218;
const Y = 12;
const TAIL = X + 4 * CELL + 60;

const Vector: React.FC = () => (
  <Diagram
    height={96}
    title="A vector"
    desc="A row of boxes, one per element of the vector x. The first four are numbered 0, 1, 2 and 3, then dots stand for the ones left out, and the last two are numbered n minus 2 and n minus 1."
    caption={
      <>
        Fig. 2: Vector Representation, x ∈ ℝ<sup>n</sup> and x<sub>i</sub> = x[i]
      </>
    }
  >
    {() => (
      <>
        <Grid x={X} y={Y} rows={1} cols={4} cell={CELL} />
        <text className="dg-text" x={X + 4 * CELL + 30} y={Y + CELL / 2 + 4} textAnchor="middle">
          …
        </text>
        <Grid x={TAIL} y={Y} rows={1} cols={2} cell={CELL} />
        {['0', '1', '2', '3'].map((label, i) => (
          <text key={label} className="dg-small" x={X + (i + 0.5) * CELL} y={Y + CELL + 18} textAnchor="middle">
            {label}
          </text>
        ))}
        {['n−2', 'n−1'].map((label, i) => (
          <text key={label} className="dg-small" x={TAIL + (i + 0.5) * CELL} y={Y + CELL + 18} textAnchor="middle">
            {label}
          </text>
        ))}
      </>
    )}
  </Diagram>
);

export default Vector;
