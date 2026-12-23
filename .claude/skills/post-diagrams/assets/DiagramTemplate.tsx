import React from 'react';
import { Box, Diagram, Label } from '@/components/diagrams/parts';

// A starting point for a post diagram. Copy this file into
// src/components/posts/<post-file-name>/, rename it and the component, and
// list it in that folder's index.ts.
//
// Say here what the picture shows and where its facts come from (the file, the
// guide or the spec section), so the next person can check them.

const DiagramTemplate: React.FC = () => (
  <Diagram
    // The drawing is 760 units wide; pick the height to fit.
    height={200}
    // A short name for the picture.
    title="What this picture is"
    // What it shows, in words, for readers who cannot see it.
    desc="Thing A hands something to thing B. B keeps it until C asks for it."
    // The one sentence a reader should take away.
    caption="A hands it to B, and B keeps it until C asks."
  >
    {(arrow) => (
      <>
        {/* Spaced capitals name a region. */}
        <text className="dg-cap" x={0} y={14}>
          A REGION
        </text>

        {/* Boxes: a title, and an optional smaller second line. */}
        <Box x={0.75} y={30} w={200} h={56} title="thing A" sub="what it is" />
        <Box x={280} y={30} w={200} h={56} title="thing B" />
        <Box x={559.25} y={30} w={200} h={56} title="thing C" />

        {/* An arrow stops a couple of units short of what it points at. */}
        <path className="dg-arrow" d="M202 58H278" markerEnd={arrow} />
        <text className="dg-small" x={240} y={50} textAnchor="middle">
          hands over
        </text>
        <path className="dg-arrow" d="M557 58H482" markerEnd={arrow} />
        <text className="dg-small" x={520} y={50} textAnchor="middle">
          asks
        </text>

        {/* A label: first line in ink, the rest smaller and muted. */}
        <Label x={0} y={124} lines={['a note', 'with a second, quieter line']} />

        {/* Filled shapes: dg-kept is the emphasised thing, dg-used the ordinary one.
            Text on a dg-kept fill needs dg-on-ink. */}
        <rect className="dg-used" x={280} y={110} width={120} height={24} />
        <rect className="dg-kept" x={400} y={110} width={80} height={24} />
        <text className="dg-small dg-on-ink" x={440} y={126} textAnchor="middle">
          kept
        </text>
        <rect className="dg-box dg-thin" x={280} y={110} width={200} height={24} />

        {/* Dashed: something that is absent, elsewhere, or gone. */}
        <rect className="dg-box dg-dashed" x={559.25} y={110} width={200} height={24} />
        <text className="dg-small" x={659} y={126} textAnchor="middle">
          not here any more
        </text>
      </>
    )}
  </Diagram>
);

export default DiagramTemplate;
