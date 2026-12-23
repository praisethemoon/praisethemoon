import React from 'react';
import { Diagram, Grid, useStepper } from '@/components/diagrams/parts';
import { DEPTH, K_TEXT, perChannel, show, volume } from './example';

// Convolution over a volume, one window at a time: the same window on every
// channel, each channel times its own slice of the kernel, and the three
// results added into one cell of a 2D output. Replaces
// conv-depth-21-1024x537.png. The channels' numbers are in <Channels />.

const CELL = 24;
const STEP = 6 * CELL + 24;
const X = 23;
const Y = 26;
const KY = Y + 6 * CELL + 34;
const OUT = 4;
const WIDE = 46;
const TALL = 30;
const CX = X + DEPTH * STEP + 26;
const CY = Y + (6 * CELL - OUT * TALL) / 2;
const SUM_Y = KY + 3 * CELL + 50;

const paren = (n: number) => (n < 0 ? `(${show(n)})` : show(n));

const VolumeConvolution: React.FC = () => {
  const { step, controls } = useStepper(
    OUT * OUT,
    (at) => `window ${at + 1} of ${OUT * OUT} · row ${Math.floor(at / OUT)}, column ${at % OUT}`,
    'Step through the windows',
  );
  const i = Math.floor(step / OUT);
  const j = step % OUT;
  const one = perChannel(i, j);

  return (
    <Diagram
      height={SUM_Y + 16}
      title="Convolution over a volume"
      desc={`Three 6 by 6 channels of an image, M[:, :, 0], M[:, :, 1] and M[:, :, 2], each with the same 3 by 3 window marked at the top left. Under each channel is its slice of the kernel, K[:, :, 0], K[:, :, 1] and K[:, :, 2], each 1, 0, minus 1 in every row. On the right is the output C, a single 4 by 4 matrix. For each window, every channel is multiplied with its slice of the kernel as in an ordinary convolution, and the three results are added into one cell of C. For the first window each channel gives ${show(perChannel(0, 0))}, so the cell is ${show(volume(0, 0))}.`}
      caption="The same window on every channel, each channel with its own slice of the kernel, and the three results added up. However deep the input, one filter gives a 2D output."
      controls={controls}
    >
      {() => (
        <>
          {Array.from({ length: DEPTH }, (_, l) => {
            const x = X + l * STEP;
            const kx = x + 3 * CELL - 1.5 * CELL;
            return (
              <g key={l}>
                <text className="dg-small dg-ink" x={x} y={Y - 10}>
                  {`M[:, :, ${l}]`}
                </text>
                <rect
                  className="dg-used dg-move"
                  x={x}
                  y={Y}
                  width={3 * CELL}
                  height={3 * CELL}
                  style={{ transform: `translate(${j * CELL}px, ${i * CELL}px)` }}
                />
                <Grid x={x} y={Y} rows={6} cols={6} cell={CELL} />
                <rect
                  className="dg-box dg-heavy dg-move"
                  x={x}
                  y={Y}
                  width={3 * CELL}
                  height={3 * CELL}
                  style={{ transform: `translate(${j * CELL}px, ${i * CELL}px)` }}
                />
                <text className="dg-text" x={x + 3 * CELL} y={Y + 6 * CELL + 22} textAnchor="middle">
                  ∗
                </text>
                <Grid x={kx} y={KY} rows={3} cols={3} cell={CELL} values={K_TEXT} />
                <text className="dg-small dg-ink" x={x + 3 * CELL} y={KY + 3 * CELL + 18} textAnchor="middle">
                  {`K[:, :, ${l}]`}
                </text>
              </g>
            );
          })}

          <text className="dg-text" x={CX - 26} y={CY + (OUT * TALL) / 2 + 5} textAnchor="middle">
            =
          </text>
          <text className="dg-cap" x={CX} y={CY - 12}>
            C · 4 × 4
          </text>
          <rect className="dg-kept" x={CX + j * WIDE} y={CY + i * TALL} width={WIDE} height={TALL} />
          <Grid
            x={CX}
            y={CY}
            rows={OUT}
            cols={OUT}
            cell={TALL}
            cellW={WIDE}
            values={Array.from({ length: OUT }, (_, r) =>
              Array.from({ length: OUT }, (_, c) => (r * OUT + c <= step ? show(volume(r, c)) : null)),
            )}
            classFor={(r, c) => (r === i && c === j ? 'dg-on-ink' : 'dg-ink')}
          />

          <text className="dg-text" x={380} y={SUM_Y} textAnchor="middle">
            {`C[${i}][${j}] = ${Array.from({ length: DEPTH }, () => paren(one)).join(' + ')} `}
            <tspan className="dg-strong">{`= ${show(volume(i, j))}`}</tspan>
          </text>
        </>
      )}
    </Diagram>
  );
};

export default VolumeConvolution;
