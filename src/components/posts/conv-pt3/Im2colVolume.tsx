import React from 'react';
import { Diagram, Grid, useStepper } from '@/components/diagrams/parts';
import { DEPTH, SMALL, SMALL_OUT, SMALL_TEXT } from './example';

// im2col over a volume, as the post describes it: for each window, the 3 x 3
// patch of channel 0 written out, then the patch of channel 1, then of
// channel 2, all in one row of M'. A 4 x 4 x 3 input has 4 windows of
// 3 * 3 * 3 = 27 numbers, so M' is 4 x 27. Replaces im2col-3d2-1024x510.png
// and im2col-3d-1024x510.png.
//
// (The post's code builds its rows with one reshape, which orders the 27
// numbers differently. Any order works as long as the kernel is flattened in
// the same one.)

const CELL = 30;
const X = 96;
const Y = 24;
const STEP = SMALL * CELL + 16;
const TINY = 16;
const PX = 262;
const PY = 188;
const PATCH = 9;
const WINDOWS = SMALL_OUT * SMALL_OUT;

const Im2colVolume: React.FC = () => {
  const { step, controls } = useStepper(
    WINDOWS,
    (at) => `window ${at + 1} of ${WINDOWS} becomes row ${at} of M′`,
    'Step through the windows',
  );
  const i = Math.floor(step / SMALL_OUT);
  const j = step % SMALL_OUT;

  return (
    <Diagram
      height={Y + DEPTH * STEP - 16 + 14}
      title="im2col over a volume"
      desc="On the left, the three channels of a 4 by 4 by 3 input, stacked: M[:, :, 0], M[:, :, 1] and M[:, :, 2], each with the same 3 by 3 window marked. On the right, the matrix M prime with 4 rows and 27 columns. Each row belongs to one window: its first 9 numbers are the window of channel 0, the next 9 the window of channel 1, the last 9 the window of channel 2. There are 4 windows, so 4 rows."
      caption="Each window gives one row of M′: its nine numbers from channel 0, then from channel 1, then from channel 2. Four windows of 27 numbers: M′ is 4 × 27."
      controls={controls}
    >
      {(arrow) => (
        <>
          {Array.from({ length: DEPTH }, (_, l) => {
            const y = Y + l * STEP;
            return (
              <g key={l}>
                <text className="dg-small dg-ink" x={X - 10} y={y + (SMALL * CELL) / 2 + 4} textAnchor="end">
                  {`M[:, :, ${l}]`}
                </text>
                <rect
                  className="dg-used dg-soft dg-move"
                  x={X}
                  y={y}
                  width={3 * CELL}
                  height={3 * CELL}
                  style={{ transform: `translate(${j * CELL}px, ${i * CELL}px)` }}
                />
                <Grid x={X} y={y} rows={SMALL} cols={SMALL} cell={CELL} values={SMALL_TEXT} />
                <rect
                  className="dg-box dg-heavy dg-move"
                  x={X}
                  y={y}
                  width={3 * CELL}
                  height={3 * CELL}
                  style={{ transform: `translate(${j * CELL}px, ${i * CELL}px)` }}
                />
              </g>
            );
          })}

          <path className="dg-arrow" d={`M${X + SMALL * CELL + 10} ${PY + 2 * TINY}H${PX - 10}`} markerEnd={arrow} />

          <text className="dg-cap" x={PX} y={PY - 36}>
            M′ · 4 × 27
          </text>
          {Array.from({ length: DEPTH }, (_, l) => (
            <text key={l} className="dg-small" x={PX + (l + 0.5) * PATCH * TINY} y={PY - 10} textAnchor="middle">
              channel {l}
            </text>
          ))}
          {Array.from({ length: WINDOWS }, (_, r) =>
            r <= step ? (
              <rect
                key={r}
                className={r === step ? 'dg-used' : 'dg-used dg-soft'}
                x={PX}
                y={PY + r * TINY}
                width={DEPTH * PATCH * TINY}
                height={TINY}
              />
            ) : null,
          )}
          <Grid x={PX} y={PY} rows={WINDOWS} cols={DEPTH * PATCH} cell={TINY} />
          <path className="dg-arrow" d={`M${PX + PATCH * TINY} ${PY}v${WINDOWS * TINY}M${PX + 2 * PATCH * TINY} ${PY}v${WINDOWS * TINY}`} />
          <rect className="dg-box dg-heavy" x={PX} y={PY + step * TINY} width={DEPTH * PATCH * TINY} height={TINY} />
          <text className="dg-small" x={PX} y={PY + WINDOWS * TINY + 20}>
            one row per window, 9 + 9 + 9 numbers
          </text>
        </>
      )}
    </Diagram>
  );
};

export default Im2colVolume;
