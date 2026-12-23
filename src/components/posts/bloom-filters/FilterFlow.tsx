import React from 'react';
import { Diagram } from '@/components/diagrams/parts';
import Bits, { CELL_H, CELL_W } from './Bits';
import { BITS, EMPTY, HASH, insert } from './hashes';

// The filter after each insert, from the post's table: empty, then "hi",
// "hello" and "hey" added one after the other. Replaces flow.png.

const X = 230;
const Y = 34;
const STEP = 58;

const hi = insert(EMPTY, HASH.hi);
const hello = insert(hi, HASH.hello);
const hey = insert(hello, HASH.hey);
const ROWS: [string, number[]][] = [
  ['empty filter', EMPTY],
  ['after inserting "hi"', hi],
  ['after inserting "hello"', hello],
  ['after inserting "hey"', hey],
];

const FilterFlow: React.FC = () => (
  <Diagram
    height={Y + ROWS.length * STEP - (STEP - CELL_H) + 14}
    title="The filter after each insert"
    desc={`Four rows of ten bits each, numbered 0 to 9. The empty filter has no bit set. ${ROWS.slice(1)
      .map(([name, bits]) => `${name[0].toUpperCase()}${name.slice(1)}, the set bits are ${bits.map((b, i) => (b ? i : -1)).filter((i) => i >= 0).join(', ')}.`)
      .join(' ')} A bit that was set stays set.`}
    caption="Figure1: Bloom filter flow"
  >
    {() => (
      <>
        {Array.from({ length: BITS }, (_, i) => (
          <text key={i} className="dg-small" x={X + (i + 0.5) * CELL_W} y={Y - 12} textAnchor="middle">
            {i}
          </text>
        ))}
        <text className="dg-small" x={X - 14} y={Y - 12} textAnchor="end">
          bit position
        </text>
        {ROWS.map(([name, bits], r) => (
          <g key={name}>
            <text className="dg-text" x={X - 14} y={Y + r * STEP + CELL_H / 2 + 4.5} textAnchor="end">
              {name}
            </text>
            <Bits x={X} y={Y + r * STEP} bits={bits} />
          </g>
        ))}
      </>
    )}
  </Diagram>
);

export default FilterFlow;
