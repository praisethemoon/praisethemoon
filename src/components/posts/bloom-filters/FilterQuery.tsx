import React from 'react';
import { Diagram } from '@/components/diagrams/parts';
import Bits, { CELL_H, CELL_W } from './Bits';
import { BITS, FULL, HASH } from './hashes';

// Asking the filter for a word: every hot bit of the word's hash must be set
// in the filter. Two cases from the post, on the filter holding "hi", "hello"
// and "hey":
//
//   <FilterQuery word="sup!" />        bits 2 and 8, both set: true, although
//                                      "sup!" was never inserted (replaces query_2.png)
//   <FilterQuery word="what's up?" />  bits 7 and 9, neither set: false
//                                      (replaces query_3.png)

const X = 230;
const Y = 34;
const FY = Y + CELL_H + 40;

type Props = { word: 'sup!' | "what's up?"; figure: number };

const FilterQuery: React.FC<Props> = ({ word, figure }) => {
  const hash = HASH[word];
  const asked = hash.map((bit, i) => (bit ? i : -1)).filter((i) => i >= 0);
  const missing = asked.filter((i) => !FULL[i]);
  const found = missing.length === 0;
  const list = (bits: number[]) => bits.join(' and ');

  return (
    <Diagram
      height={FY + CELL_H + 64}
      title={`Querying the filter for "${word}"`}
      desc={`Two rows of ten bits, numbered 0 to 9. The top row is the hash of "${word}", with bits ${list(asked)} set. The bottom row is the filter after inserting "hi", "hello" and "hey", with bits 0, 1, 2, 3, 5 and 8 set. A line goes from each set bit of the hash down to the same bit of the filter. ${
        found
          ? `Bits ${list(asked)} are both set in the filter, so the answer is true, although "${word}" was never inserted.`
          : `Bits ${list(missing)} are not set in the filter, so the answer is false.`
      }`}
      caption={`Figure${figure}: Querying for a value, query bits are outlined.`}
    >
      {(arrow) => (
        <>
          {Array.from({ length: BITS }, (_, i) => (
            <text key={i} className="dg-small" x={X + (i + 0.5) * CELL_W} y={Y - 12} textAnchor="middle">
              {i}
            </text>
          ))}
          <text className="dg-text" x={X - 14} y={Y + CELL_H / 2 + 4.5} textAnchor="end">
            {`hash("${word}")`}
          </text>
          <Bits x={X} y={Y} bits={hash} />
          <text className="dg-text" x={X - 14} y={FY + CELL_H / 2 + 4.5} textAnchor="end">
            filter
          </text>
          <Bits x={X} y={FY} bits={FULL} />

          {asked.map((i) => {
            const cx = X + (i + 0.5) * CELL_W;
            const set = FULL[i] === 1;
            return (
              <g key={i}>
                <path className="dg-arrow" d={`M${cx} ${Y + CELL_H + 4}V${FY - 9}`} markerEnd={arrow} />
                <rect
                  className={`dg-box dg-heavy ${set ? 'dg-ring' : 'dg-dashed'}`}
                  x={X + i * CELL_W - 4}
                  y={FY - 4}
                  width={CELL_W + 8}
                  height={CELL_H + 8}
                />
                <text className="dg-small dg-ink" x={cx} y={FY + CELL_H + 24} textAnchor="middle">
                  {set ? 'set' : 'not set'}
                </text>
              </g>
            );
          })}

          <text className="dg-text" x={X} y={FY + CELL_H + 52}>
            {found ? `bits ${list(asked)} are set: ` : `bits ${list(missing)} are not set: `}
            <tspan className="dg-strong">{found ? 'true' : 'false'}</tspan>
            {found && <tspan className="dg-small">{`   (a false positive: "${word}" was never inserted)`}</tspan>}
          </text>
        </>
      )}
    </Diagram>
  );
};

export default FilterQuery;
