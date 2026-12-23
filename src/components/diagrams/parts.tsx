import React, { useEffect, useId, useState } from 'react';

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
  /** Buttons for a diagram the reader can step through. Shown under the drawing. */
  controls?: React.ReactNode;
  /** Receives the arrowhead reference to use as markerEnd / markerStart. */
  children: (arrow: string) => React.ReactNode;
};

export const Diagram: React.FC<DiagramProps> = ({ width = 760, height, title, desc, caption, controls, children }) => {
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
      {controls}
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

type GridProps = {
  x: number;
  y: number;
  rows: number;
  cols: number;
  /** Side of one square cell. */
  cell: number;
  /** Width of a cell, when it is not square: `cell` is then its height. */
  cellW?: number;
  /** What to write in each cell, row by row. Leave out for an empty grid. */
  values?: (string | null | undefined)[][];
  /** Extra classes for the text of one cell, e.g. dg-on-ink for a cell on a dg-kept fill. */
  classFor?: (row: number, col: number) => string;
};

/**
 * A matrix: an outlined block of square cells with quiet lines between them.
 * Draw fills (a highlighted cell, a window) before it, so its lines and
 * numbers stay on top.
 */
export const Grid: React.FC<GridProps> = ({ x, y, rows, cols, cell, cellW = cell, values, classFor }) => {
  const w = cols * cellW;
  const h = rows * cell;
  const lines = [
    ...Array.from({ length: cols - 1 }, (_, i) => `M${x + (i + 1) * cellW} ${y}v${h}`),
    ...Array.from({ length: rows - 1 }, (_, i) => `M${x} ${y + (i + 1) * cell}h${w}`),
  ].join('');
  return (
    <g>
      {lines && <path className="dg-line" d={lines} />}
      <rect className="dg-box" x={x} y={y} width={w} height={h} />
      {values?.map((row, r) =>
        row.map(
          (value, c) =>
            value != null && (
              <text
                key={`${r},${c}`}
                className={`dg-small ${classFor?.(r, c) ?? 'dg-ink'}`}
                x={x + (c + 0.5) * cellW}
                y={y + (r + 0.5) * cell + 4}
                textAnchor="middle"
              >
                {value}
              </text>
            ),
        ),
      )}
    </g>
  );
};

/**
 * For a diagram the reader steps through: which step it is on, and the
 * back / play / next buttons to hand to <Diagram controls>. `describe` says
 * where a step is, e.g. "window 3 of 16".
 */
export function useStepper(count: number, describe: (step: number) => string, label = 'Step through') {
  const last = count - 1;
  const [step, setStep] = useState(0);
  const [playing, setPlaying] = useState(false);

  useEffect(() => {
    if (!playing) return;
    const timer = setInterval(() => setStep((s) => Math.min(s + 1, last)), 900);
    return () => clearInterval(timer);
  }, [playing, last]);
  useEffect(() => {
    if (step === last) setPlaying(false);
  }, [step, last]);

  const controls = (
    <div className="diagram-controls" role="group" aria-label={label}>
      <button type="button" onClick={() => setStep((s) => Math.max(0, s - 1))} disabled={step === 0}>
        ← back
      </button>
      <button
        type="button"
        onClick={() => {
          if (!playing && step === last) setStep(0);
          setPlaying((p) => !p);
        }}
      >
        {playing ? 'pause' : step === last ? 'replay' : 'play'}
      </button>
      <button type="button" onClick={() => setStep((s) => Math.min(last, s + 1))} disabled={step === last}>
        next →
      </button>
      <span aria-live="polite">{describe(step)}</span>
    </div>
  );

  return { step, controls };
}
