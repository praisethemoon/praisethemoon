import React from 'react';
import { Box, Diagram, Label } from '@/components/diagrams/parts';

// The three ways data crosses between Type-C processes (spec 3.10.1):
// down through spawn arguments, up through the return value, and sideways
// through a channel. The channel is drawn as what it is in the VM: an object
// of its own, outside every heap, owned by no process.
const DataCrossing: React.FC = () => (
  <Diagram
    height={320}
    title="Three ways data crosses between processes"
    desc="Parent A passes spawn arguments down to child B: they are shared by reference and read-only while shared. Child B passes its return value up to parent A: the arenas holding it change owner and nothing is copied. Sideways, a process talks to another process through a channel. The channel is an object of its own, owned by no process. A channel message is a copy of small data, or a new arena."
    caption="Processes never share a heap, so data has three ways across. A channel is its own object: it belongs to no process and connects any two, related or not."
  >
    {(arrow) => (
      <>
        <Box x={0.75} y={16} w={250} h={60} title="parent A" />
        <Box x={0.75} y={244} w={250} h={60} title="child B" />

        {/* down */}
        <path className="dg-arrow" d="M40 76V242" markerEnd={arrow} />
        <Label x={52} y={142} lines={['spawn arguments', 'shared by reference,', 'read-only while shared']} />

        {/* up */}
        <path className="dg-arrow" d="M222 244V78" markerEnd={arrow} />
        <Label x={234} y={142} lines={['return value', 'arenas change owner,', 'nothing is copied']} />

        {/* sideways, through the channel object */}
        <Label x={495} y={196} anchor="middle" lines={['channel message', 'a copy of small data,', 'or a new arena']} />
        <Box x={420} y={244} w={150} h={60} title="channel" sub="owned by no process" />
        <Box x={619.25} y={244} w={140} h={60} title="another process" />
        <path className="dg-arrow" d="M253 274H418" markerStart={arrow} markerEnd={arrow} />
        <path className="dg-arrow" d="M572 274H617" markerStart={arrow} markerEnd={arrow} />
      </>
    )}
  </Diagram>
);

export default DataCrossing;
