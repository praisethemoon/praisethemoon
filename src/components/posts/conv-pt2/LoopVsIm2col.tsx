import React from 'react';
import { Diagram } from '@/components/diagrams/parts';

// Time of one convolution with a 3 x 3 kernel, loop version against im2col,
// for square matrices from 3 x 3 to 21 x 21. Data: the %timeit output of the
// post's own notebook (conv-comparison.ipynb, gist 26396a67), mean of 7 runs,
// measured by the author on a MacBook Pro i5. Replaces the notebook's plot,
// which had the time on the horizontal axis.

// [side of the matrix, loop in microseconds, im2col in microseconds]
const DATA: [number, number, number][] = [
  [3, 9.54, 43.7],
  [5, 74.3, 42.9],
  [7, 198, 41.8],
  [9, 378, 43.2],
  [11, 626, 43.8],
  [13, 929, 47.3],
  [15, 1300, 47.4],
  [17, 1730, 48.3],
  [19, 2330, 50.5],
  [21, 2770, 54.1],
];

const L = 52;
const R = 610;
const T = 34;
const B = 300;
const TOP = 3000;

const f = (v: number) => Number(v.toFixed(1));
const x = (side: number) => f(L + ((R - L) * (side * side - 9)) / (441 - 9));
const y = (micro: number) => f(B - (micro / TOP) * (B - T));
const line = (column: 1 | 2) => DATA.map((d, i) => `${i ? 'L' : 'M'}${x(d[0])} ${y(d[column])}`).join('');
const ms = (micro: number) => `${(micro / 1000).toFixed(2)} ms`;

const LEGEND: [string, string][] = [
  ['dg-series', 'im2col'],
  ['dg-series-quiet', 'loop'],
];

const LoopVsIm2col: React.FC = () => {
  const last = DATA[DATA.length - 1];
  let legendX = 0;
  return (
    <Diagram
      height={B + 50}
      title="Loop against im2col: time of one convolution"
      desc="A line chart. The horizontal axis is the number of cells in the matrix, from 9 for a 3 by 3 matrix to 441 for a 21 by 21 matrix. The vertical axis is the time of one convolution in milliseconds. The loop version starts at 0.01 milliseconds and climbs steadily to 2.77 milliseconds at 21 by 21. The im2col version stays almost flat, from 0.04 to 0.05 milliseconds. Only for the smallest matrix, 3 by 3, is the loop faster."
      caption="The loop’s time grows with the matrix; im2col stays near 0.05 ms. Only for the smallest matrix, 3 × 3, is the loop faster."
    >
      {() => (
        <>
          {LEGEND.map(([cls, text]) => {
            const at = legendX;
            legendX += 28 + text.length * 6.9 + 26;
            return (
              <g key={text}>
                <path className={cls} d={`M${at} 10H${at + 22}`} />
                <text className="dg-small" x={at + 28} y={14}>
                  {text}
                </text>
              </g>
            );
          })}

          {[0, 1000, 2000, 3000].map((v) => (
            <g key={v}>
              <path className="dg-grid" d={`M${L} ${y(v)}H${R}`} />
              <text className="dg-small" x={L - 8} y={y(v) + 4} textAnchor="end">
                {v / 1000} ms
              </text>
            </g>
          ))}
          {[3, 11, 15, 21].map((side) => (
            <text key={side} className="dg-small" x={x(side)} y={B + 18} textAnchor={side === 3 ? 'start' : 'middle'}>
              {side} × {side}
            </text>
          ))}
          <text className="dg-small" x={(L + R) / 2} y={B + 40} textAnchor="middle">
            size of the matrix
          </text>

          <path className="dg-series-quiet" d={line(1)} />
          <path className="dg-series" d={line(2)} />
          {DATA.map((d) => (
            <g key={d[0]}>
              <circle className="dg-dot-quiet" cx={x(d[0])} cy={y(d[1])} r={4}>
                <title>{`${d[0]} × ${d[0]}, loop: ${ms(d[1])}`}</title>
              </circle>
              <circle className="dg-dot" cx={x(d[0])} cy={y(d[2])} r={4}>
                <title>{`${d[0]} × ${d[0]}, im2col: ${ms(d[2])}`}</title>
              </circle>
            </g>
          ))}

          <text className="dg-text" x={R + 12} y={y(last[1]) + 4}>
            loop
          </text>
          <text className="dg-small" x={R + 50} y={y(last[1]) + 4}>
            {ms(last[1])}
          </text>
          <text className="dg-text dg-strong" x={R + 12} y={y(last[2]) - 4}>
            im2col
          </text>
          <text className="dg-small" x={R + 66} y={y(last[2]) - 4}>
            {ms(last[2])}
          </text>
        </>
      )}
    </Diagram>
  );
};

export default LoopVsIm2col;
