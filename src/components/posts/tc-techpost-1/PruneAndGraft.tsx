import React, { useId } from 'react';

// How a finished child process hands its memory to its parent in Type-V:
// prune (one last collection that keeps only what outsiders can name), then
// graft (the surviving arenas are appended to the parent's heap, nothing copied).
// Follows "Handing a whole heap to another process" in the typec repository's
// documentation/docs/guide/garbage-collector.md and "Handing off the heap" in
// processes.md. Styles: the .diagram rules in globals.css.

type Kind = 'kept' | 'other';
type Segment = [start: number, width: number, kind: Kind];

const STRIP_W = 208;
const STRIP_H = 16;

const PARENT_X = 212;
const CHILD_X = 520;
const BOX_W = 240;
const BOX_H = 120;
const ROWS = [30, 186, 342];

// Parent A's own arenas.
const A1: Segment[] = [[0, 156, 'other']];
const A2: Segment[] = [[0, 96, 'other']];
// Child B's arenas when it returns: the result is scattered among the rest.
const B1: Segment[] = [[0, 62, 'other'], [62, 30, 'kept'], [92, 116, 'other']];
const B2: Segment[] = [[0, 208, 'other']];
const B3: Segment[] = [[0, 124, 'other'], [124, 30, 'kept'], [154, 16, 'other'], [170, 20, 'kept'], [190, 18, 'other']];
const B4: Segment[] = [[0, 112, 'other']];

const keptOnly = (segments: Segment[]) => segments.filter(([, , kind]) => kind === 'kept');

const stripY = (row: number, i: number) => ROWS[row] + 16 + i * 24;

/** One arena, drawn as a strip of cells. */
const Strip: React.FC<{ x: number; y: number; segments: Segment[] }> = ({ x, y, segments }) => (
  <g>
    {segments.map(([start, width, kind]) => (
      <rect
        key={start}
        className={kind === 'kept' ? 'dg-kept' : 'dg-used'}
        x={x + start}
        y={y}
        width={width}
        height={STRIP_H}
      />
    ))}
    <rect className="dg-box dg-thin" x={x} y={y} width={STRIP_W} height={STRIP_H} />
  </g>
);

/** An arena with nothing left in it, on its way back to the cage. */
const EmptyStrip: React.FC<{ x: number; y: number }> = ({ x, y }) => (
  <g>
    <rect className="dg-box dg-thin dg-dashed" x={x} y={y} width={STRIP_W} height={STRIP_H} />
    <text className="dg-small" x={x + STRIP_W / 2} y={y + 12} textAnchor="middle">
      back to the cage
    </text>
  </g>
);

const Step: React.FC<{ row: number; title: string; lines: string[] }> = ({ row, title, lines }) => (
  <g>
    <text className="dg-cap" x={0} y={ROWS[row] + 14}>
      {title}
    </text>
    {lines.map((line, i) => (
      <text key={line} className="dg-small" x={0} y={ROWS[row] + 38 + i * 17}>
        {line}
      </text>
    ))}
  </g>
);

const PruneAndGraft: React.FC = () => {
  const id = useId().replace(/:/g, '');
  const px = PARENT_X + 16;
  const cx = CHILD_X + 16;

  return (
    <figure className="diagram">
      <div className="diagram-scroll">
        <svg viewBox="0 0 760 506" role="img" aria-labelledby={`title${id} desc${id}`}>
          <title id={`title${id}`}>Prune and graft</title>
          <desc id={`desc${id}`}>
            Three steps. One: child process B returns; its result sits in its own heap of four
            arenas, mixed with everything else it allocated. Two, prune: B runs one last
            collection that keeps only the result and what it exported; two arenas end up empty
            and go back to the cage. Three, graft: the two remaining arenas are appended to
            parent A&apos;s heap without copying any object, and B is gone.
          </desc>
          <defs>
            <marker
              id={`arrow${id}`}
              markerUnits="userSpaceOnUse"
              markerWidth="10"
              markerHeight="10"
              refX="8"
              refY="5"
              orient="auto"
            >
              <path className="dg-head" d="M2 1.5L8 5L2 8.5" />
            </marker>
          </defs>

          <text className="dg-cap" x={PARENT_X} y={14}>
            PARENT A
          </text>
          <text className="dg-cap" x={CHILD_X} y={14}>
            CHILD B
          </text>

          {/* 1: B returns */}
          <Step
            row={0}
            title="1 · B RETURNS"
            lines={['B is done. Its result sits', "in B's own heap, mixed", 'with everything else it', 'allocated.']}
          />
          <rect className="dg-box" x={PARENT_X + 0.75} y={ROWS[0]} width={BOX_W} height={BOX_H} />
          <Strip x={px} y={stripY(0, 0)} segments={A1} />
          <Strip x={px} y={stripY(0, 1)} segments={A2} />
          <rect className="dg-box" x={CHILD_X - 0.75} y={ROWS[0]} width={BOX_W} height={BOX_H} />
          <Strip x={cx} y={stripY(0, 0)} segments={B1} />
          <Strip x={cx} y={stripY(0, 1)} segments={B2} />
          <Strip x={cx} y={stripY(0, 2)} segments={B3} />
          <Strip x={cx} y={stripY(0, 3)} segments={B4} />

          {/* 2: prune */}
          <Step
            row={1}
            title="2 · PRUNE"
            lines={['B collects one last time.', 'Only the result and what', 'it exported survive. Empty', 'arenas go back to the cage.']}
          />
          <rect className="dg-box" x={PARENT_X + 0.75} y={ROWS[1]} width={BOX_W} height={BOX_H} />
          <Strip x={px} y={stripY(1, 0)} segments={A1} />
          <Strip x={px} y={stripY(1, 1)} segments={A2} />
          <rect className="dg-box" x={CHILD_X - 0.75} y={ROWS[1]} width={BOX_W} height={BOX_H} />
          <Strip x={cx} y={stripY(1, 0)} segments={keptOnly(B1)} />
          <EmptyStrip x={cx} y={stripY(1, 1)} />
          <Strip x={cx} y={stripY(1, 2)} segments={keptOnly(B3)} />
          <EmptyStrip x={cx} y={stripY(1, 3)} />

          {/* 3: graft */}
          <Step
            row={2}
            title="3 · GRAFT"
            lines={['The arenas that are left', "join A's heap. Nothing is", 'copied, so every pointer', 'stays valid.']}
          />
          <rect className="dg-box" x={PARENT_X + 0.75} y={ROWS[2]} width={BOX_W} height={BOX_H} />
          <Strip x={px} y={stripY(2, 0)} segments={A1} />
          <Strip x={px} y={stripY(2, 1)} segments={A2} />
          <Strip x={px} y={stripY(2, 2)} segments={keptOnly(B1)} />
          <Strip x={px} y={stripY(2, 3)} segments={keptOnly(B3)} />
          <rect className="dg-box dg-dashed" x={CHILD_X - 0.75} y={ROWS[2]} width={BOX_W} height={BOX_H} />
          <text className="dg-small" x={CHILD_X + BOX_W / 2} y={ROWS[2] + 50} textAnchor="middle">
            B is gone
          </text>
          <path
            className="dg-arrow"
            d={`M${CHILD_X - 4} ${stripY(2, 2) + 20}H${PARENT_X + BOX_W + 6}`}
            markerEnd={`url(#arrow${id})`}
          />

          {/* legend */}
          <rect className="dg-kept" x={PARENT_X} y={488} width={22} height={12} />
          <text className="dg-small" x={PARENT_X + 30} y={498}>
            the result and exported objects
          </text>
          <rect className="dg-used" x={CHILD_X} y={488} width={22} height={12} />
          <text className="dg-small" x={CHILD_X + 30} y={498}>
            other objects
          </text>
        </svg>
      </div>
      <figcaption>
        Prune and graft: a finished child hands whole arenas to its parent. Objects stay where they are.
        Small heaps, and children that hold no references into other processes, skip the prune
        and are grafted as they are.
      </figcaption>
    </figure>
  );
};

export default PruneAndGraft;
