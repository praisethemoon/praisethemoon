import React from 'react';
import { Box, Diagram } from '@/components/diagrams/parts';

// Scheduling states of a Type-V process, simplified from the lifecycle in the
// typec repository's documentation/docs/guide/processes.md.
const ProcessLifecycle: React.FC = () => (
  <Diagram
    height={226}
    title="Life of a process"
    desc="A spawned process is ready. A worker picks it and it runs. If its time slice is used up it goes back to ready. If it blocks, it waits on a channel, a child or I/O until it is woken up and becomes ready again. When its function returns or fails it is dead, and its heap goes to the parent."
    caption="A waiting process is parked, not blocking a thread: its worker moves on to the next ready one."
  >
    {(arrow) => (
      <>
        <text className="dg-small" x={2} y={62}>
          spawn
        </text>
        <path className="dg-arrow" d="M2 70H38" markerEnd={arrow} />

        <Box x={40.75} y={45} w={130} h={50} title="ready" />
        <Box x={330.75} y={45} w={130} h={50} title="running" />
        <Box x={610.75} y={45} w={130} h={50} title="dead" />
        <Box x={270.75} y={160} w={250} h={50} title="waiting" sub="on a channel, a child, or I/O" />

        <path className="dg-arrow" d="M172 62H329" markerEnd={arrow} />
        <text className="dg-small" x={250} y={54} textAnchor="middle">
          a worker picks it
        </text>

        <path className="dg-arrow" d="M330 80H173" markerEnd={arrow} />
        <text className="dg-small" x={250} y={96} textAnchor="middle">
          time slice used up
        </text>

        <path className="dg-arrow" d="M462 70H609" markerEnd={arrow} />
        <text className="dg-small" x={535} y={62} textAnchor="middle">
          returns or fails
        </text>

        <path className="dg-arrow" d="M396 96V158" markerEnd={arrow} />
        <text className="dg-small" x={406} y={132}>
          blocks
        </text>

        <path className="dg-arrow" d="M270 185H105V97" markerEnd={arrow} />
        <text className="dg-small" x={115} y={150}>
          woken up
        </text>

        <text className="dg-small" x={675.75} y={116} textAnchor="middle">
          its heap goes
        </text>
        <text className="dg-small" x={675.75} y={132} textAnchor="middle">
          to the parent
        </text>
      </>
    )}
  </Diagram>
);

export default ProcessLifecycle;
