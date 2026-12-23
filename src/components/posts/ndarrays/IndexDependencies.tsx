import React from 'react';
import { Diagram, Grid } from '@/components/diagrams/parts';

// Which sizes each index is multiplied by when a 4D index (i, j, k, l) into
// an array of shape (n, m, d, t) is turned into one flat index: every size
// that comes after it. From Eq. 4 of the post:
//   flat = i*m*d*t + j*d*t + k*t + l
// Replaces shape-index-dependencies.png.

const W = 50;
const H = 36;
const SHAPE = ['n', 'm', 'd', 't'];
const INDEX = ['i', 'j', 'k', 'l'];
const PANEL_W = 4 * W;
const LABEL = 56;
const PANELS = [
  { x: 60 + LABEL, y: 16 },
  { x: 440 + LABEL, y: 16 },
  { x: 60 + LABEL, y: 206 },
  { x: 440 + LABEL, y: 206 },
];
const RISE = 96; // from the shape row down to the index row

const IndexDependencies: React.FC = () => (
  <Diagram
    height={PANELS[3].y + RISE + H + 44}
    title="What each index is multiplied by"
    desc="Four small panels, one per index of a 4D array. Each shows the shape, n, m, d, t, above the index, i, j, k, l. In the first panel, arrows go from i to m, d and t: i is multiplied by m times d times t. In the second, from j to d and t: j is multiplied by d times t. In the third, from k to t: k is multiplied by t. In the fourth, l has no arrow: it is added as it is."
    caption="Fig. 11: Index dependencies for a 4D space index, each index is multiplied with a set of dimension sizes which forms some pattern that we can code efficiently."
  >
    {(arrow) => (
      <>
        {PANELS.map(({ x, y }, p) => {
          const term = [INDEX[p], ...SHAPE.slice(p + 1)].join(' × ');
          return (
            <g key={p}>
              <text className="dg-small" x={x - 14} y={y + H / 2 + 4} textAnchor="end">
                shape
              </text>
              <Grid x={x} y={y} rows={1} cols={4} cell={H} cellW={W} values={[SHAPE]} />
              <text className="dg-small" x={x - 14} y={y + RISE + H / 2 + 4} textAnchor="end">
                index
              </text>
              <rect className="dg-kept" x={x + p * W} y={y + RISE} width={W} height={H} />
              <Grid
                x={x}
                y={y + RISE}
                rows={1}
                cols={4}
                cell={H}
                cellW={W}
                values={[INDEX]}
                classFor={(_, c) => (c === p ? 'dg-on-ink' : 'dg-ink')}
              />
              {SHAPE.slice(p + 1).map((_, n) => (
                <path
                  key={n}
                  className="dg-arrow"
                  d={`M${x + (p + 0.5) * W} ${y + RISE - 4}L${x + (p + 1 + n + 0.5) * W} ${y + H + 8}`}
                  markerEnd={arrow}
                />
              ))}
              <text className="dg-text" x={x + PANEL_W / 2} y={y + RISE + H + 24} textAnchor="middle">
                {term}
              </text>
            </g>
          );
        })}
      </>
    )}
  </Diagram>
);

export default IndexDependencies;
