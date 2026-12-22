import React from 'react';
import { Diagram } from '@/components/diagrams/parts';

// Type-V keeps an object's mark outside the object: every arena has a block
// bitmap and a mark bitmap, one bit per 16-byte cell. Two bits give four cell
// states, and a sweep is three boolean operations over the bitmaps (see "Two
// bitmaps, four cell states" in the typec repository's garbage-collector.md).

type State = 'black' | 'white' | 'free';
type Block = { cells: number; state: State };

const X0 = 150;
const CELL = 30;

const BEFORE: Block[] = [
  { cells: 3, state: 'black' },
  { cells: 2, state: 'white' },
  { cells: 3, state: 'free' },
  { cells: 4, state: 'black' },
  { cells: 2, state: 'white' },
  { cells: 3, state: 'black' },
  { cells: 3, state: 'free' },
];

// A major sweep: block' = block & mark, mark' = block ^ mark.
const AFTER: Block[] = BEFORE.map((b) => ({
  cells: b.cells,
  state: b.state === 'black' ? 'white' : 'free',
}));

// The first cell of a block carries its two bits; the cells after it carry none.
const BITS: Record<State, { block: number; mark: number }> = {
  black: { block: 1, mark: 1 },
  white: { block: 1, mark: 0 },
  free: { block: 0, mark: 1 },
};

const Row: React.FC<{ y: number; title: string; blocks: Block[] }> = ({ y, title, blocks }) => {
  let cell = 0;
  const placed = blocks.map((b) => {
    const start = cell;
    cell += b.cells;
    return { ...b, start };
  });
  const total = cell;

  const bitRow = (which: 'block' | 'mark', rowY: number) => (
    <g>
      <text className="dg-small" x={X0 - 12} y={rowY} textAnchor="end">
        {which} bits
      </text>
      {Array.from({ length: total }, (_, i) => {
        const owner = placed.find((b) => b.start === i);
        const bit = owner ? BITS[owner.state][which] : 0;
        return (
          <text key={i} className={bit ? 'dg-text dg-strong' : 'dg-small'} x={X0 + i * CELL + CELL / 2} y={rowY} textAnchor="middle">
            {bit}
          </text>
        );
      })}
    </g>
  );

  return (
    <g>
      <text className="dg-cap" x={X0} y={y}>
        {title}
      </text>
      {bitRow('block', y + 24)}
      {bitRow('mark', y + 44)}
      <text className="dg-small" x={X0 - 12} y={y + 72} textAnchor="end">
        cells
      </text>
      {placed.map((b) => {
        const x = X0 + b.start * CELL;
        const w = b.cells * CELL;
        return (
          <g key={b.start}>
            <rect
              className={b.state === 'black' ? 'dg-kept' : b.state === 'free' ? 'dg-box dg-thin dg-dashed' : 'dg-box dg-thin'}
              x={x + 1.5}
              y={y + 54}
              width={w - 3}
              height={28}
            />
            <text className={`dg-small ${b.state === 'black' ? 'dg-on-ink' : ''}`} x={x + w / 2} y={y + 72} textAnchor="middle">
              {b.state}
            </text>
          </g>
        );
      })}
    </g>
  );
};

const BitmapSweep: React.FC = () => (
  <Diagram
    height={250}
    title="A sweep, on bits alone"
    desc="A row of twenty cells holding seven blocks, shown before and after a major sweep, with the block bitmap and the mark bitmap above it. Only the first cell of a block carries bits: block 1 mark 1 is a black, reached block; block 1 mark 0 is a white, unreached block; block 0 mark 1 is a free block. After the sweep, computed as block AND mark and block XOR mark, every black block has become white and every white block has become free, without touching any object."
    caption="A major sweep, on bits alone: unreached blocks become free blocks, survivors become white again. No object is read or written."
  >
    {(arrow) => (
      <>
        <Row y={14} title="BEFORE" blocks={BEFORE} />
        <path className="dg-arrow" d={`M${X0 + 14} 106V134`} markerEnd={arrow} />
        <text className="dg-small" x={X0 + 28} y={124}>
          block = block &amp; mark, mark = block ^ mark
        </text>
        <Row y={156} title="AFTER A MAJOR SWEEP" blocks={AFTER} />
      </>
    )}
  </Diagram>
);

export default BitmapSweep;
