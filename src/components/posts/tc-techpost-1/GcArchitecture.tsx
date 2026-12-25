import React, { useId } from 'react';

// Architecture of Type-V's garbage collector, drawn for the blog.
// Facts and numbers follow documentation/docs/guide/garbage-collector.md in the
// typec repository (256 KiB arenas, 16-byte cells, 64-slot store buffer, a 16 GiB
// arena cage and a 64 GiB huge reservation). Colours come from the theme tokens,
// see the .diagram rules in globals.css.

type BoxProps = {
  x: number;
  y: number;
  w: number;
  h: number;
  title: string;
  sub?: string;
};

const Box: React.FC<BoxProps> = ({ x, y, w, h, title, sub }) => (
  <g>
    <rect className="dg-box" x={x} y={y} width={w} height={h} />
    <text className="dg-text" x={x + w / 2} y={y + h / 2 + (sub ? -3 : 4.5)} textAnchor="middle">
      {title}
    </text>
    {sub && (
      <text className="dg-small" x={x + w / 2} y={y + h / 2 + 13} textAnchor="middle">
        {sub}
      </text>
    )}
  </g>
);

/** One arena: header, the two bitmaps, then cells up to the bump frontier. */
const Arena: React.FC<{ y: number; used: number; labels?: boolean }> = ({ y, used, labels }) => {
  const x = 16;
  const h = 30;
  const parts = [40, 84, 84, 204];
  const cellsX = x + parts[0] + parts[1] + parts[2];
  const text = y + h / 2 + 4;

  return (
    <g>
      <rect className="dg-used" x={cellsX} y={y} width={used} height={h} />
      <rect className="dg-box" x={x} y={y} width={412} height={h} />
      <path
        className="dg-line"
        d={`M${x + parts[0]} ${y}v${h}M${x + parts[0] + parts[1]} ${y}v${h}M${cellsX} ${y}v${h}`}
      />
      {labels && (
        <>
          <text className="dg-small" x={x + parts[0] / 2} y={text} textAnchor="middle">
            hdr
          </text>
          <text className="dg-small" x={x + parts[0] + parts[1] / 2} y={text} textAnchor="middle">
            block bits
          </text>
          <text
            className="dg-small"
            x={x + parts[0] + parts[1] + parts[2] / 2}
            y={text}
            textAnchor="middle"
          >
            mark bits
          </text>
          <text className="dg-small dg-ink" x={cellsX + used / 2} y={text} textAnchor="middle">
            objects
          </text>
          <text className="dg-small" x={cellsX + used + (204 - used) / 2} y={text} textAnchor="middle">
            free
          </text>
        </>
      )}
    </g>
  );
};

const GcArchitecture: React.FC = () => {
  const id = useId().replace(/:/g, '');
  const arrow = `url(#arrow${id})`;

  return (
    <figure className="diagram">
      <div className="diagram-scroll">
        <svg viewBox="0 0 760 584" role="img" aria-labelledby={`title${id} desc${id}`}>
          <title id={`title${id}`}>Architecture of the Type-V garbage collector</title>
          <desc id={`desc${id}`}>
            Each process has its own collector and heap. Inside a process, allocating drives a
            pacing countdown and storing a pointer goes through a write barrier. The collector
            cycles through paused, mark and sweep on the same thread. The heap is made of 256
            kibibyte arenas, each with a header, a block bitmap, a mark bitmap and 16-byte cells,
            plus separately mapped huge objects. Arenas come from a 16 gibibyte arena cage and
            huge objects from a 64 gibibyte reservation; both are shared by all processes.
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

          {/* ---- other processes ---- */}
          <text className="dg-cap" x={604} y={14}>
            OTHER PROCESSES
          </text>
          <rect className="dg-box dg-dashed" x={614} y={36} width={140} height={448} />
          <rect className="dg-box dg-dashed dg-paper" x={604} y={26} width={140} height={448} />
          <text className="dg-small" x={674} y={238} textAnchor="middle">
            own heap
          </text>
          <text className="dg-small" x={674} y={256} textAnchor="middle">
            own collector
          </text>
          <text className="dg-small" x={674} y={274} textAnchor="middle">
            same layout
          </text>

          {/* ---- one process ---- */}
          <text className="dg-cap" x={0} y={14}>
            ONE PROCESS
          </text>
          <rect className="dg-box" x={0.75} y={26} width={576} height={448} />
          <path className="dg-line" d="M0.75 126h576M0.75 320h576" />

          {/* mutator */}
          <text className="dg-cap" x={16} y={48}>
            MUTATOR
          </text>
          <text className="dg-small" x={93} y={48}>
            the running program
          </text>
          <Box x={16} y={64} w={200} h={44} title="allocate an object" />
          <Box x={300} y={64} w={260} h={44} title="store a pointer in an object" />
          <path className="dg-arrow" d="M108 108V162" markerEnd={arrow} />
          <path className="dg-arrow" d="M430 108V162" markerEnd={arrow} />

          {/* collector */}
          <text className="dg-cap" x={16} y={148}>
            COLLECTOR
          </text>
          {/* starts right of the arrow coming down from "allocate" */}
          <text className="dg-small" x={124} y={148}>
            same thread, no locks, small slices
          </text>
          <Box x={16} y={164} w={200} h={44} title="pacing countdown" sub="one slice when it hits 0" />
          <Box x={300} y={164} w={260} h={44} title="write barrier" sub="tests one bit in the header" />

          <path className="dg-arrow" d="M64 208V248" markerEnd={arrow} />
          <text className="dg-small" x={74} y={233}>
            advances the cycle
          </text>
          <path className="dg-arrow" d="M430 208V228H234V248" markerEnd={arrow} />
          <text className="dg-small" x={332} y={222} textAnchor="middle">
            store buffer, 64 slots
          </text>

          <Box x={16} y={250} w={96} h={44} title="paused" />
          <Box x={140} y={250} w={188} h={44} title="mark" sub="drains the gray stacks" />
          <Box x={356} y={250} w={204} h={44} title="sweep" sub="frees unmarked blocks" />
          <path className="dg-arrow" d="M112 272H138" markerEnd={arrow} />
          <path className="dg-arrow" d="M328 272H354" markerEnd={arrow} />
          <path className="dg-arrow" d="M458 294V307H64V296" markerEnd={arrow} />

          {/* heap */}
          <text className="dg-cap" x={16} y={342}>
            HEAP
          </text>
          <text className="dg-small" x={66} y={342}>
            objects never move, sizes are in 16-byte cells
          </text>
          <Arena y={356} used={128} labels />
          <text className="dg-small" x={16} y={401}>
            arena, 256 KiB: objects that hold pointers
          </text>
          <Arena y={412} used={78} />
          <text className="dg-small" x={16} y={457}>
            arena, 256 KiB: strings and byte arrays, never traversed
          </text>
          <Box x={444} y={356} w={116} h={86} title="huge objects" sub="32 KiB and up" />

          {/* ---- shared address space ---- */}
          <path className="dg-arrow" d="M222 516V477" markerEnd={arrow} />
          <text className="dg-small" x={232} y={500}>
            arenas
          </text>
          <path className="dg-arrow" d="M502 516V477" markerEnd={arrow} />
          <text className="dg-small" x={512} y={500}>
            large blocks
          </text>

          <rect className="dg-box" x={0.75} y={516} width={428} height={46} />
          <text className="dg-text" x={16} y={536}>
            arena cage
          </text>
          <text className="dg-small" x={16} y={553}>
            16 GiB of address space, 65,536 arenas
          </text>
          <rect className="dg-box" x={444.75} y={516} width={314.5} height={46} />
          <text className="dg-text" x={460} y={536}>
            huge reservation
          </text>
          <text className="dg-small" x={460} y={553}>
            64 GiB of address space
          </text>
          <text className="dg-cap" x={0} y={580}>
            SHARED BY ALL PROCESSES
          </text>
        </svg>
      </div>
      <figcaption>
        Type-V&apos;s collector: every process has its own heap and its own collector. Only the
        two address reservations at the bottom are shared.
      </figcaption>
    </figure>
  );
};

export default GcArchitecture;
