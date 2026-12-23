import React from 'react';
import { Diagram, Grid } from '@/components/diagrams/parts';
import { CHANNEL_TEXT, DEPTH } from './example';

// An image as a 3D matrix: three channels, each a 6 x 6 matrix, shape
// 6 x 6 x 3. Replaces conv-depth-11.png.

const CELL = 34;
const GAP = 30;
const X = (760 - DEPTH * 6 * CELL - (DEPTH - 1) * GAP) / 2;
const Y = 14;

const Channels: React.FC = () => (
  <Diagram
    height={Y + 6 * CELL + 34}
    title="A 3D matrix, channel by channel"
    desc="Three 6 by 6 matrices side by side, labelled M[:, :, 0], M[:, :, 1] and M[:, :, 2]. They are the three channels of one image of shape 6 by 6 by 3. In this example all three hold the same numbers."
    caption="An image of shape 6 × 6 × 3 is three 6 × 6 matrices, one per channel. Here all three hold the same numbers."
  >
    {() => (
      <>
        {Array.from({ length: DEPTH }, (_, l) => {
          const x = X + l * (6 * CELL + GAP);
          return (
            <g key={l}>
              <Grid x={x} y={Y} rows={6} cols={6} cell={CELL} values={CHANNEL_TEXT} />
              <text className="dg-text" x={x + 3 * CELL} y={Y + 6 * CELL + 22} textAnchor="middle">
                {`M[:, :, ${l}]`}
              </text>
            </g>
          );
        })}
      </>
    )}
  </Diagram>
);

export default Channels;
