import React from 'react';
import { Diagram } from '@/components/diagrams/parts';

// A 3 x 3 matrix stored as an array of arrays, as it can end up in heap
// memory: the table of row pointers in one place and each row somewhere
// else, in any order, with other memory in between. Replaces
// matrix_arrayxarray_mem1.png (the order of the blocks is the one drawn there).

const X = 270;
const W = 220;
const Y = 20;
const CELL = 24;

type Block = { kind: 'other'; h: number } | { kind: 'cells'; cells: string[]; name: string; row?: number };
const BLOCKS: Block[] = [
  { kind: 'other', h: 30 },
  { kind: 'cells', cells: ['M[1][0]', 'M[1][1]', 'M[1][2]'], name: 'row 1', row: 1 },
  { kind: 'other', h: 34 },
  { kind: 'cells', cells: ['pointer to row 0', 'pointer to row 1', 'pointer to row 2'], name: 'the table of rows' },
  { kind: 'other', h: 34 },
  { kind: 'cells', cells: ['M[0][0]', 'M[0][1]', 'M[0][2]'], name: 'row 0', row: 0 },
  { kind: 'other', h: 48 },
  { kind: 'cells', cells: ['M[2][0]', 'M[2][1]', 'M[2][2]'], name: 'row 2', row: 2 },
  { kind: 'other', h: 30 },
];

let cursor = Y;
const PLACED = BLOCKS.map((block) => {
  const y = cursor;
  const h = block.kind === 'other' ? block.h : block.cells.length * CELL;
  cursor += h;
  return { block, y, h };
});
const BOTTOM = cursor;
const TABLE = PLACED.find((p) => p.block.kind === 'cells' && p.block.row === undefined)!;
const rowTop = (row: number) => PLACED.find((p) => p.block.kind === 'cells' && p.block.row === row)!.y;
// How far left each arrow swings, so the three do not run on top of each other.
const SWING = [70, 40, 100];

const MatrixMemory: React.FC = () => (
  <Diagram
    height={BOTTOM + 14}
    title="An array of arrays in heap memory"
    desc="A tall strip stands for the heap memory. From top to bottom it holds: other memory, the three elements of row 1, other memory, a table of three pointers (to row 0, row 1 and row 2), other memory, the three elements of row 0, other memory, the three elements of row 2, and other memory. An arrow goes from each pointer in the table to the start of its row. The rows are not next to each other and not in order."
    caption="Fig. 6: Memory allocation of arrays of arrays."
  >
    {(arrow) => (
      <>
        <text className="dg-cap" x={X} y={Y - 6}>
          THE HEAP MEMORY
        </text>
        {PLACED.map(({ block, y, h }, n) =>
          block.kind === 'other' ? (
            <g key={n}>
              <rect className="dg-used dg-soft" x={X} y={y} width={W} height={h} />
              <text className="dg-small" x={X + W / 2} y={y + h / 2 + 4} textAnchor="middle">
                other memory
              </text>
            </g>
          ) : (
            <g key={n}>
              {block.row === undefined && <rect className="dg-used" x={X} y={y} width={W} height={h} />}
              {block.cells.map((cell, i) => (
                <g key={cell}>
                  {i > 0 && <path className="dg-line" d={`M${X} ${y + i * CELL}h${W}`} />}
                  <text className="dg-small dg-ink" x={X + W / 2} y={y + (i + 0.5) * CELL + 4} textAnchor="middle">
                    {cell}
                  </text>
                </g>
              ))}
              <path className="dg-arrow" d={`M${X} ${y}h${W}M${X} ${y + h}h${W}`} />
              <path className="dg-arrow" d={`M${X + W + 10} ${y + 4}h6v${h - 8}h-6`} />
              <text className="dg-text" x={X + W + 26} y={y + h / 2 + 4.5}>
                {block.name}
              </text>
            </g>
          ),
        )}
        <rect className="dg-box" x={X} y={Y} width={W} height={BOTTOM - Y} />

        {[0, 1, 2].map((row) => {
          const from = TABLE.y + (row + 0.5) * CELL;
          const to = rowTop(row) + CELL / 2;
          const out = X - SWING[row];
          return (
            <path
              key={row}
              className="dg-arrow"
              d={`M${X - 4} ${from}C${out} ${from} ${out} ${to} ${X - 8} ${to}`}
              markerEnd={arrow}
            />
          );
        })}
      </>
    )}
  </Diagram>
);

export default MatrixMemory;
