import React, { useId } from 'react';

// Shared pieces for diagrams in blog posts. A post's own diagrams live in
// src/components/posts/<post>/ and build on these. Colours and type come from the theme
// tokens through the .diagram / .dg-* rules in globals.css.

type DiagramProps = {
  width?: number;
  height: number;
  /** Short name of the picture, read by screen readers. */
  title: string;
  /** What the picture shows, in words, for readers who cannot see it. */
  desc: string;
  caption: React.ReactNode;
  /** Receives the arrowhead reference to use as markerEnd / markerStart. */
  children: (arrow: string) => React.ReactNode;
};

export const Diagram: React.FC<DiagramProps> = ({ width = 760, height, title, desc, caption, children }) => {
  const id = useId().replace(/:/g, '');

  return (
    <figure className="diagram">
      <div className="diagram-scroll">
        <svg viewBox={`0 0 ${width} ${height}`} role="img" aria-labelledby={`title${id} desc${id}`}>
          <title id={`title${id}`}>{title}</title>
          <desc id={`desc${id}`}>{desc}</desc>
          <defs>
            <marker
              id={`arrow${id}`}
              markerUnits="userSpaceOnUse"
              markerWidth="10"
              markerHeight="10"
              refX="8"
              refY="5"
              orient="auto-start-reverse"
            >
              <path className="dg-head" d="M2 1.5L8 5L2 8.5" />
            </marker>
          </defs>
          {children(`url(#arrow${id})`)}
        </svg>
      </div>
      <figcaption>{caption}</figcaption>
    </figure>
  );
};

type BoxProps = {
  x: number;
  y: number;
  w: number;
  h: number;
  title?: string;
  sub?: string;
  dashed?: boolean;
};

/** A box with a centred title and an optional smaller second line. */
export const Box: React.FC<BoxProps> = ({ x, y, w, h, title, sub, dashed }) => (
  <g>
    <rect className={`dg-box ${dashed ? 'dg-dashed' : ''}`} x={x} y={y} width={w} height={h} />
    {title && (
      <text className="dg-text" x={x + w / 2} y={y + h / 2 + (sub ? -3 : 4.5)} textAnchor="middle">
        {title}
      </text>
    )}
    {sub && (
      <text className="dg-small" x={x + w / 2} y={y + h / 2 + 13} textAnchor="middle">
        {sub}
      </text>
    )}
  </g>
);

type LabelProps = {
  x: number;
  y: number;
  /** First line is drawn in ink, the rest smaller and muted. */
  lines: string[];
  anchor?: 'start' | 'middle';
};

export const Label: React.FC<LabelProps> = ({ x, y, lines, anchor = 'start' }) => (
  <g>
    {lines.map((line, i) => (
      <text key={line} className={i === 0 ? 'dg-text' : 'dg-small'} x={x} y={y + (i === 0 ? 0 : 2 + i * 16)} textAnchor={anchor}>
        {line}
      </text>
    ))}
  </g>
);
