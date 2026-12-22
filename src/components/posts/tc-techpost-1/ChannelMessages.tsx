import React from 'react';
import { Diagram } from '@/components/diagrams/parts';

// What a channel message is in Type-C (spec 3.10.3, channels.md "Pointers
// across a channel"): small data is copied into the channel and copied out
// again; anything larger is built in a new arena that the channel holds and the
// receiver adopts. Objects never move, and a message is never a pointer into
// the sender's heap. The channel is its own object, outside every heap.

const SENDER_X = 0.75;
const CHANNEL_X = 270;
const RECEIVER_X = 539.25;
const BOX_W = 220;
const RING_X = CHANNEL_X + 20;
const CELL = 36;

const Panel: React.FC<{ x: number; y: number; h: number; label: string; children?: React.ReactNode }> = ({
  x,
  y,
  h,
  label,
  children,
}) => (
  <g>
    <rect className="dg-box" x={x} y={y} width={BOX_W} height={h} />
    <text className="dg-small" x={x + 14} y={y + 21}>
      {label}
    </text>
    {children}
  </g>
);

/** The channel's ring buffer, with something in its second slot. */
const Ring: React.FC<{ y: number; content: 'value' | 'reference' }> = ({ y, content }) => (
  <g>
    {content === 'value' ? (
      <rect className="dg-kept" x={RING_X + CELL + 5} y={y + 5} width={CELL - 10} height={16} />
    ) : (
      <rect className="dg-kept" x={RING_X + CELL + 14} y={y + 9} width={8} height={8} />
    )}
    <rect className="dg-box dg-thin" x={RING_X} y={y} width={CELL * 5} height={26} />
    <path className="dg-line" d={[1, 2, 3, 4].map((i) => `M${RING_X + i * CELL} ${y}v26`).join('')} />
  </g>
);

/** A message arena: partly filled, drawn like the arenas in the other diagrams. */
const Arena: React.FC<{ x: number; y: number }> = ({ x, y }) => (
  <g>
    <rect className="dg-kept" x={x} y={y} width={84} height={16} />
    <rect className="dg-box dg-thin" x={x} y={y} width={144} height={16} />
  </g>
);

const ChannelMessages: React.FC = () => (
  <Diagram
    height={310}
    title="A channel message: a copy of small data, or a new arena"
    desc="The channel is drawn as its own object between the sender's heap and the receiver's heap. First row, copy: a small value in the sender's heap is copied into a slot of the channel, and copied out into the receiver's heap; the sender keeps its own. Second row, new arena: a larger message is built in a new arena that is not part of the sender's heap; the channel holds that arena, with a reference to it in a slot, until the receiver takes the message and adopts the same arena. The sender keeps nothing. No object moves."
    caption="The channel is an object of its own, outside every heap. A message is either a copy, or a new arena that the channel holds until the receiver adopts it. No object ever moves."
  >
    {(arrow) => (
      <>
        {/* ---- copy ---- */}
        <text className="dg-cap" x={0} y={14}>
          COPY
        </text>
        <text className="dg-small" x={56} y={14}>
          small data: numbers, strings, flat structs
        </text>
        <Panel x={SENDER_X} y={30} h={84} label="sender's heap">
          <rect className="dg-kept" x={14} y={66} width={40} height={18} />
          <rect className="dg-used" x={60} y={66} width={64} height={18} />
        </Panel>
        <path className="dg-arrow" d="M222 78H268" markerEnd={arrow} />
        <text className="dg-small" x={245} y={70} textAnchor="middle">
          copy
        </text>
        <Panel x={CHANNEL_X} y={30} h={84} label="channel">
          <Ring y={66} content="value" />
        </Panel>
        <path className="dg-arrow" d="M491 78H537" markerEnd={arrow} />
        <text className="dg-small" x={514} y={70} textAnchor="middle">
          copy
        </text>
        <Panel x={RECEIVER_X} y={30} h={84} label="receiver's heap">
          <rect className="dg-used" x={553} y={66} width={50} height={18} />
          <rect className="dg-kept" x={609} y={66} width={40} height={18} />
        </Panel>

        {/* ---- new arena ---- */}
        <text className="dg-cap" x={0} y={166}>
          NEW ARENA
        </text>
        <text className="dg-small" x={98} y={166}>
          anything larger, built inside with ch.send
        </text>
        <Panel x={SENDER_X} y={182} h={110} label="sender's heap">
          <rect className="dg-used" x={14} y={218} width={64} height={18} />
          <text className="dg-small" x={14} y={272}>
            keeps nothing
          </text>
        </Panel>
        <path className="dg-arrow" d="M222 266H268" markerEnd={arrow} />
        <text className="dg-small" x={245} y={258} textAnchor="middle">
          build
        </text>
        <Panel x={CHANNEL_X} y={182} h={110} label="channel">
          <Ring y={212} content="reference" />
          <path className="dg-arrow" d={`M${RING_X + CELL + 18} 230V256`} markerEnd={arrow} />
          <Arena x={RING_X} y={258} />
        </Panel>
        <path className="dg-arrow" d="M491 266H537" markerEnd={arrow} />
        <text className="dg-small" x={514} y={258} textAnchor="middle">
          adopt
        </text>
        <Panel x={RECEIVER_X} y={182} h={110} label="receiver's heap">
          <rect className="dg-used" x={553} y={218} width={50} height={18} />
          <Arena x={553} y={258} />
          <text className="dg-small" x={553} y={250}>
            same arena, new owner
          </text>
        </Panel>
      </>
    )}
  </Diagram>
);

export default ChannelMessages;
