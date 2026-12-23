import React from 'react';
import { Diagram } from '@/components/diagrams/parts';

// A vector as it sits in heap memory: one unbroken block of cells. The
// variable is the address of the first cell (the base pointer); element i is
// at base pointer + i. Replaces vector_mem.png.

const X = 150;
const W = 240;
const Y = 20;
const CELL = 26;
const TOP = 56; // other memory above the vector
const ROWS = 8;
const BOTTOM = 70;
const H = TOP + ROWS * CELL + BOTTOM;
const cellY = (i: number) => Y + TOP + i * CELL;

// [cell, what is in it, how to reach it]
const MARKS: [number, string, string][] = [
  [0, 'x[0]', 'base pointer'],
  [1, 'x[1]', 'base pointer + 1'],
  [2, 'x[2]', 'base pointer + 2'],
  [7, 'x[n−1]', 'base pointer + n − 1'],
];

const VectorMemory: React.FC = () => (
  <Diagram
    height={Y + H + 14}
    title="A vector in heap memory"
    desc="A tall strip stands for the heap memory. In the middle of it, eight cells in a row with nothing between them hold the vector: x[0], x[1], x[2] and so on down to x[n minus 1]. Above and below is other memory. Arrows from the right point at the cells: the base pointer points at x[0], base pointer plus 1 at x[1], base pointer plus 2 at x[2], and base pointer plus n minus 1 at the last one."
    caption="Fig. 3: Vector, as stored in heap memory (RAM), where n is the size of the vector"
  >
    {(arrow) => (
      <>
        <text className="dg-cap" x={X} y={Y - 6}>
          THE HEAP MEMORY
        </text>
        <rect className="dg-used dg-soft" x={X} y={Y} width={W} height={TOP} />
        <rect className="dg-used dg-soft" x={X} y={cellY(ROWS)} width={W} height={BOTTOM} />
        <text className="dg-small" x={X + W / 2} y={Y + TOP / 2 + 4} textAnchor="middle">
          other memory
        </text>
        <text className="dg-small" x={X + W / 2} y={cellY(ROWS) + BOTTOM / 2 + 4} textAnchor="middle">
          other memory
        </text>
        {Array.from({ length: ROWS - 1 }, (_, i) => (
          <path key={i} className="dg-line" d={`M${X} ${cellY(i + 1)}h${W}`} />
        ))}
        <rect className="dg-box" x={X} y={Y} width={W} height={H} />
        <path className="dg-arrow" d={`M${X} ${cellY(0)}h${W}M${X} ${cellY(ROWS)}h${W}`} />
        <text className="dg-small" x={X + W / 2} y={cellY(4.5) + 4} textAnchor="middle">
          …
        </text>

        {MARKS.map(([i, name, how]) => (
          <g key={name}>
            <text className="dg-small dg-ink" x={X + W / 2} y={cellY(i) + CELL / 2 + 4} textAnchor="middle">
              {name}
            </text>
            <path className="dg-arrow" d={`M${X + W + 70} ${cellY(i) + CELL / 2}H${X + W + 8}`} markerEnd={arrow} />
            <text className="dg-text" x={X + W + 80} y={cellY(i) + CELL / 2 + 4.5}>
              {how}
            </text>
          </g>
        ))}
      </>
    )}
  </Diagram>
);

export default VectorMemory;
