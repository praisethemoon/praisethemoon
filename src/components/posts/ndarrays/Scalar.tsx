import React from 'react';
import { Diagram } from '@/components/diagrams/parts';

// A scalar: one number in one box. Replaces scalar.png.

const Scalar: React.FC = () => (
  <Diagram
    height={72}
    title="A scalar"
    desc="A single box holding one number, named x."
    caption="Fig. 1: A Scalar Example, x ∈ ℝ"
  >
    {() => (
      <>
        <rect className="dg-box" x={358} y={10} width={44} height={44} />
        <text className="dg-text" x={380} y={37} textAnchor="middle">
          x
        </text>
      </>
    )}
  </Diagram>
);

export default Scalar;
