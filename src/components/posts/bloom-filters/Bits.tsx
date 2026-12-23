import React from 'react';

// One row of bit cells: a set bit is filled, an unset one is empty.
export const CELL_W = 44;
export const CELL_H = 34;

const Bits: React.FC<{ x: number; y: number; bits: readonly number[] }> = ({ x, y, bits }) => (
  <g>
    {bits.map((bit, i) => (
      <g key={i}>
        {bit === 1 && <rect className="dg-kept" x={x + i * CELL_W} y={y} width={CELL_W} height={CELL_H} />}
        <text
          className={`dg-small ${bit ? 'dg-on-ink' : ''}`}
          x={x + (i + 0.5) * CELL_W}
          y={y + CELL_H / 2 + 4}
          textAnchor="middle"
        >
          {bit}
        </text>
        {i > 0 && <path className={bits[i - 1] && bit ? 'dg-cut' : 'dg-line'} d={`M${x + i * CELL_W} ${y}v${CELL_H}`} />}
      </g>
    ))}
    <rect className="dg-box" x={x} y={y} width={bits.length * CELL_W} height={CELL_H} />
  </g>
);

export default Bits;
