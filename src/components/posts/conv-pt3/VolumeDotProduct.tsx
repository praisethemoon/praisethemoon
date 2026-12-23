import React from 'react';
import { Diagram, Grid } from '@/components/diagrams/parts';
import { SMALL_OUT, show, volume } from './example';

// Convolution over a volume as one matrix product: M' (4 x 27, one row per
// window) times the flattened kernel K' (27 x 1) gives 4 numbers, reshaped to
// the 2 x 2 output. The input is 4 x 4 x 3, the kernel 3 x 3 x 3, the stride 1.
// Replaces conv-im2col-1-filter-3d-1024x351.png, which left the result empty
// and labelled the kernel 9 x 1.

const TINY = 16;
const THIN = 12;
const WIDE = 46;
const TALL = 28;
const PX = 14;
const KX = PX + 27 * TINY + 36;
const KY = 34;
const MID = KY + (27 * THIN) / 2;
const PY = MID - 2 * TINY;
const CX = KX + TINY + 36;
const CY = MID - 2 * TALL;
const RX = CX + WIDE + 64;
const RY = MID - TALL;
const WINDOWS = SMALL_OUT * SMALL_OUT;

const RESULT = Array.from({ length: WINDOWS }, (_, p) => volume(Math.floor(p / SMALL_OUT), p % SMALL_OUT));

const VolumeDotProduct: React.FC = () => (
  <Diagram
    height={KY + 27 * THIN + 32}
    title="Convolution over a volume as a matrix product"
    desc={`The matrix M prime, 4 rows by 27 columns, is multiplied by the flattened kernel K prime, a column of 27. The result C is a column of 4 numbers, one per window: ${RESULT.map(show).join(', ')}. An arrow labelled reshape turns it into the 2 by 2 output: ${show(RESULT[0])} and ${show(RESULT[1])} in the first row, ${show(RESULT[2])} and ${show(RESULT[3])} in the second.`}
    caption="M′ times the flattened kernel gives one number per window. Four windows give four numbers, reshaped to the 2 × 2 output."
  >
    {(arrow) => (
      <>
        <text className="dg-cap" x={PX} y={PY - 12}>
          M′
        </text>
        <rect className="dg-used dg-soft" x={PX} y={PY} width={27 * TINY} height={TINY} />
        <Grid x={PX} y={PY} rows={WINDOWS} cols={27} cell={TINY} />
        <path className="dg-arrow" d={`M${PX + 9 * TINY} ${PY}v${WINDOWS * TINY}M${PX + 18 * TINY} ${PY}v${WINDOWS * TINY}`} />
        <rect className="dg-box dg-heavy" x={PX} y={PY} width={27 * TINY} height={TINY} />
        <text className="dg-small" x={PX + (27 * TINY) / 2} y={PY + WINDOWS * TINY + 18} textAnchor="middle">
          4 × 27
        </text>

        <text className="dg-text" x={KX - 18} y={MID + 5} textAnchor="middle">
          ·
        </text>

        <text className="dg-cap" x={KX} y={KY - 12}>
          K′
        </text>
        <Grid x={KX} y={KY} rows={27} cols={1} cell={THIN} cellW={TINY} />
        <path className="dg-arrow" d={`M${KX} ${KY + 9 * THIN}h${TINY}M${KX} ${KY + 18 * THIN}h${TINY}`} />
        <text className="dg-small" x={KX + TINY / 2} y={KY + 27 * THIN + 18} textAnchor="middle">
          27 × 1
        </text>

        <text className="dg-text" x={CX - 18} y={MID + 5} textAnchor="middle">
          =
        </text>

        <text className="dg-cap" x={CX} y={CY - 12}>
          C
        </text>
        <rect className="dg-kept" x={CX} y={CY} width={WIDE} height={TALL} />
        <Grid
          x={CX}
          y={CY}
          rows={WINDOWS}
          cols={1}
          cell={TALL}
          cellW={WIDE}
          values={RESULT.map((n) => [show(n)])}
          classFor={(r) => (r === 0 ? 'dg-on-ink' : 'dg-ink')}
        />
        <text className="dg-small" x={CX + WIDE / 2} y={CY + WINDOWS * TALL + 18} textAnchor="middle">
          4 × 1
        </text>

        <path className="dg-arrow" d={`M${CX + WIDE + 10} ${MID}H${RX - 12}`} markerEnd={arrow} />
        <text className="dg-small" x={CX + WIDE + 31} y={MID - 10} textAnchor="middle">
          reshape
        </text>

        <text className="dg-cap" x={RX} y={RY - 12}>
          C
        </text>
        <rect className="dg-kept" x={RX} y={RY} width={WIDE} height={TALL} />
        <Grid
          x={RX}
          y={RY}
          rows={SMALL_OUT}
          cols={SMALL_OUT}
          cell={TALL}
          cellW={WIDE}
          values={Array.from({ length: SMALL_OUT }, (_, r) => RESULT.slice(r * SMALL_OUT, (r + 1) * SMALL_OUT).map(show))}
          classFor={(r, c) => (r === 0 && c === 0 ? 'dg-on-ink' : 'dg-ink')}
        />
        <text className="dg-small" x={RX + (SMALL_OUT * WIDE) / 2} y={RY + SMALL_OUT * TALL + 18} textAnchor="middle">
          2 × 2
        </text>
      </>
    )}
  </Diagram>
);

export default VolumeDotProduct;
