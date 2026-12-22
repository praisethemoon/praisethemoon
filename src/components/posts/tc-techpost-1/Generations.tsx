import React from 'react';
import { Diagram } from '@/components/diagrams/parts';

// Generations without a nursery: in Type-V a minor sweep keeps survivors black
// (mark = block | mark) and a major sweep whitens them (mark = block ^ mark).
// An object's generation is its mark bit. See "Generational mode" in the typec
// repository's garbage-collector.md.

type Chip = 'white' | 'black' | 'freed' | 'none';

const COLS = [170, 320, 470, 620];
const CHIP_W = 124;
const CHIP_H = 30;
const HEADERS = [
  { title: 'allocated', op: '' },
  { title: 'minor sweep', op: 'block | mark' },
  { title: 'minor sweep', op: 'block | mark' },
  { title: 'major sweep', op: 'block ^ mark' },
];
const ROWS: { name: string; note: string; chips: Chip[]; dead?: number }[] = [
  { name: 'stays in use', note: 'visited once, then left alone', chips: ['white', 'black', 'black', 'white'] },
  { name: 'dies young', note: 'gone at the first sweep', chips: ['white', 'freed', 'none', 'none'] },
  { name: 'dies old', note: 'garbage, but kept until a major', chips: ['white', 'black', 'black', 'freed'], dead: 2 },
];
const LABEL: Record<Chip, string> = { white: 'white · young', black: 'black · old', freed: 'freed', none: '' };

const Generations: React.FC = () => (
  <Diagram
    height={236}
    title="Generations from one operator"
    desc="Three objects followed through two minor sweeps and one major sweep. All are allocated white, which means young. An object that stays in use turns black, meaning old, at the first minor sweep, stays black through the second, and is turned white again by the major sweep. An object that dies young is freed at the first minor sweep. An object that dies after it has turned black stays black through the minor sweeps even though nothing uses it, and is only freed at the major sweep."
    caption="A minor sweep only frees young objects and never looks at old ones again. The price is that old garbage waits for the next major sweep."
  >
    {(arrow) => (
      <>
        {HEADERS.map((h, i) => (
          <g key={i}>
            <text className="dg-cap" x={COLS[i]} y={14}>
              {h.title.toUpperCase()}
            </text>
            <text className="dg-small" x={COLS[i]} y={32}>
              {h.op}
            </text>
          </g>
        ))}
        {ROWS.map((row, r) => {
          const y = 52 + r * 60;
          return (
            <g key={row.name}>
              <text className="dg-text" x={0} y={y + 16}>
                {row.name}
              </text>
              <text className="dg-small" x={0} y={y + 34}>
                {row.note.length > 22 ? row.note.slice(0, row.note.lastIndexOf(' ', 22)) : row.note}
              </text>
              {row.note.length > 22 && (
                <text className="dg-small" x={0} y={y + 49}>
                  {row.note.slice(row.note.lastIndexOf(' ', 22) + 1)}
                </text>
              )}
              {row.chips.map((chip, i) => {
                if (chip === 'none') return null;
                const x = COLS[i];
                return (
                  <g key={i}>
                    {i > 0 && <path className="dg-arrow" d={`M${COLS[i - 1] + CHIP_W + 3} ${y + 15}H${x - 4}`} markerEnd={arrow} />}
                    <rect
                      className={chip === 'black' ? 'dg-kept' : chip === 'freed' ? 'dg-box dg-thin dg-dashed' : 'dg-box dg-thin'}
                      x={x}
                      y={y}
                      width={CHIP_W}
                      height={CHIP_H}
                    />
                    <text className={`dg-small ${chip === 'black' ? 'dg-on-ink' : ''}`} x={x + CHIP_W / 2} y={y + 19} textAnchor="middle">
                      {LABEL[chip]}
                    </text>
                    {row.dead === i && (
                      <text className="dg-small" x={x + CHIP_W / 2} y={y + 46} textAnchor="middle">
                        no longer used
                      </text>
                    )}
                  </g>
                );
              })}
            </g>
          );
        })}
      </>
    )}
  </Diagram>
);

export default Generations;
