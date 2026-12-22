import React from 'react';
import { Box, Diagram } from '@/components/diagrams/parts';

// The four colours of the quad-colour collector, as Type-V implements them:
// the mark bit (in the arena's bitmap) and the gray bit (in the object's
// header) make white, light gray, dark gray and black. See "What colour a new
// object is born" and "The write barrier" in the typec repository's
// garbage-collector.md.
const QuadColor: React.FC = () => (
  <Diagram
    height={296}
    title="The four colours of an object"
    desc="Four states in a square. A new object is light gray: mark bit 0, gray bit 1. When the marker reaches it, it becomes dark gray: mark 1, gray 1, and is queued. Once traversed it is black: mark 1, gray 0. Writing to a black object makes it dark gray again. A major sweep turns black back to white: mark 0, gray 0. Writing to a white object makes it light gray; the marker reaching a white object makes it dark gray. An object that is still white or light gray at sweep time is freed."
    caption="Two bits make four colours. The mark bit lives in the arena's bitmap. The gray bit is in the object's header, and it is the only thing the write barrier looks at."
  >
    {(arrow) => (
      <>
        <Box x={60.75} y={40} w={220} h={64} title="light gray" sub="mark 0 · gray 1" />
        <Box x={480.25} y={40} w={220} h={64} title="dark gray" sub="mark 1 · gray 1" />
        <Box x={60.75} y={196} w={220} h={64} title="white" sub="mark 0 · gray 0" />
        <Box x={480.25} y={196} w={220} h={64} title="black" sub="mark 1 · gray 0" />

        <text className="dg-small" x={2} y={64}>
          new
        </text>
        <path className="dg-arrow" d="M2 72H58" markerEnd={arrow} />

        <path className="dg-arrow" d="M282 62H478" markerEnd={arrow} />
        <text className="dg-small" x={380} y={54} textAnchor="middle">
          reached by the marker
        </text>

        <path className="dg-arrow" d="M590 105V194" markerEnd={arrow} />
        <text className="dg-small" x={582} y={154} textAnchor="end">
          traversed
        </text>
        <path className="dg-arrow" d="M640 195V106" markerEnd={arrow} />
        <text className="dg-small" x={650} y={154}>
          written to
        </text>

        <path className="dg-arrow" d="M478 228H283" markerEnd={arrow} />
        <text className="dg-small" x={380} y={220} textAnchor="middle">
          major sweep
        </text>

        <path className="dg-arrow" d="M130 195V106" markerEnd={arrow} />
        <text className="dg-small" x={140} y={154}>
          written to
        </text>

        <path className="dg-arrow" d="M282 196L478 106" markerEnd={arrow} />
        <text className="dg-small" x={396} y={166}>
          reached
        </text>

        <text className="dg-small" x={60} y={284}>
          still white or light gray at sweep time: freed
        </text>
      </>
    )}
  </Diagram>
);

export default QuadColor;
