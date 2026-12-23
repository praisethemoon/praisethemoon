import React from 'react';
import { Diagram, Grid } from '@/components/diagrams/parts';
import { DEPTH, K_TEXT } from './example';

// Flattening a 3 x 3 x 3 kernel into one column of 27: slice 0 written out,
// then slice 1, then slice 2, the same order as the rows of M' in
// <Im2colVolume />. Replaces im2col-filter-3d-1.png.

const CELL = 34;
const KX = 200;
const KY = 34;
const STEP = 3 * CELL + 16;
const TINY = 12;
const CX = 470;
const CY = KY + (DEPTH * STEP - 16 - 27 * TINY) / 2;
const MID = KY + (DEPTH * STEP - 16) / 2;

const FlattenVolumeKernel: React.FC = () => (
  <Diagram
    height={KY + DEPTH * STEP - 16 + 14}
    title="Flattening a 3D kernel"
    desc="On the left, the three slices of a 3 by 3 by 3 kernel, stacked: K[:, :, 0], K[:, :, 1] and K[:, :, 2], each with 1, 0, minus 1 in every row. An arrow labelled flatten points to a column of 27 cells on the right, K prime. Its first 9 cells are slice 0, the next 9 slice 1, the last 9 slice 2."
    caption="The three slices of the kernel written out one after the other as a single column of 27."
  >
    {(arrow) => (
      <>
        <text className="dg-cap" x={KX} y={KY - 12}>
          K · 3 × 3 × 3
        </text>
        {Array.from({ length: DEPTH }, (_, l) => {
          const y = KY + l * STEP;
          const top = CY + l * 9 * TINY;
          return (
            <g key={l}>
              <text className="dg-small dg-ink" x={KX - 12} y={y + 1.5 * CELL + 4} textAnchor="end">
                {`K[:, :, ${l}]`}
              </text>
              <Grid x={KX} y={y} rows={3} cols={3} cell={CELL} values={K_TEXT} />
              {l > 0 && <path className="dg-arrow" d={`M${CX} ${top}h22`} />}
              <path className="dg-arrow" d={`M${CX + 32} ${top + 4}h6v${9 * TINY - 8}h-6`} />
              <text className="dg-small" x={CX + 48} y={top + 4.5 * TINY + 4}>
                {`K[:, :, ${l}]`}
              </text>
            </g>
          );
        })}

        <path className="dg-arrow" d={`M${KX + 3 * CELL + 18} ${MID}H${CX - 14}`} markerEnd={arrow} />
        <text className="dg-small" x={(KX + 3 * CELL + CX) / 2 + 2} y={MID - 10} textAnchor="middle">
          flatten
        </text>

        <text className="dg-cap" x={CX} y={CY - 12}>
          K′ · 27 × 1
        </text>
        <Grid x={CX} y={CY} rows={27} cols={1} cell={TINY} cellW={22} />
      </>
    )}
  </Diagram>
);

export default FlattenVolumeKernel;
