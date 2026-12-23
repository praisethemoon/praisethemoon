import React from 'react';
import { Diagram, Grid } from '@/components/diagrams/parts';

// The two things a convolution takes: a matrix M and a smaller kernel K.
// Sizes as in the post's example (6 x 6 and 3 x 3). Replaces conv-1-1.png.

const CELL = 36;
const MX = 178;
const MY = 34;
const KX = MX + 6 * CELL + 80;
const KY = MY + (6 * CELL - 3 * CELL) / 2;

const MatrixAndKernel: React.FC = () => (
  <Diagram
    height={MY + 6 * CELL + 14}
    title="A matrix and a kernel"
    desc="Two empty grids side by side with the convolution sign between them. The matrix M on the left has 6 rows and 6 columns. The kernel K on the right is smaller: 3 rows and 3 columns."
    caption="A matrix M of 6 × 6 and a kernel K of 3 × 3. The kernel is also called a filter."
  >
    {() => (
      <>
        <text className="dg-cap" x={MX} y={MY - 12}>
          MATRIX M
        </text>
        <Grid x={MX} y={MY} rows={6} cols={6} cell={CELL} />

        <text className="dg-text" x={MX + 6 * CELL + 40} y={MY + 3 * CELL + 5} textAnchor="middle">
          ∗
        </text>

        <text className="dg-cap" x={KX} y={KY - 12}>
          KERNEL K
        </text>
        <Grid x={KX} y={KY} rows={3} cols={3} cell={CELL} />
      </>
    )}
  </Diagram>
);

export default MatrixAndKernel;
