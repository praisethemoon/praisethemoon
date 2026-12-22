import React, { useId } from 'react';
import { MEAN_DISTANCE_KM, phaseName, shadowPath, type MoonNow } from '@/lib/moon';

// The site's moon, drawn as a small instrument showing the real moon right now.
//
//   centre       the disc: phase, libration (the craters drift as the face
//                nods) and distance (the disc is larger when the moon is near)
//   inner ring   a phase dial lying in a tilted plane around the moon, so its
//                far half passes behind the disc and its near half in front.
//                One turn is one lunation. The four small moons mark new
//                (far left), first quarter (far right), full (near right) and
//                last quarter (near left).
//   outer curve  in the same plane: the moon's distance all the way round this
//                lunation, further out where it is further away. The dot is
//                the moon now; the spoke ties it to the dial.
//
// The numbers behind it are written out under the chart by the side column.
// Everything that depends on the time appears once the page has loaded, since
// only the visitor's clock knows it. Colours come from the theme tokens.
const R = 30;
const CRATERS = [
  { x: -10, y: -6, r: 4 },
  { x: 7, y: 4, r: 5 },
  { x: -3, y: 11, r: 3 },
  { x: 13, y: -10, r: 2 },
  { x: -14, y: 7, r: 2 },
  { x: 2, y: -12, r: 2 },
];
const GLOW = [3, 2, 1];
const RADIANS = Math.PI / 180;

// Half the size of the drawing: wide enough for the outer curve, tall enough for the glow.
const VIEW_X = 97;
const VIEW_Y = 55;

// The tilted plane the rings lie in.
const SQUASH = 0.42; // how flat a circle in that plane looks: 1 face-on, 0 edge-on
const ROLL = -18 * RADIANS; // and the plane is turned a little, right side up
const DIAL = 58;
const ORBIT = 88; // radius of the curve at the moon's mean distance…
const ORBIT_SWING = 6.5; // …and how far it moves for 25,000 km nearer or further

const f = (value: number) => Number(value.toFixed(2));

/** Where a phase sits round the rings: new moon at the far left, then clockwise seen from above. */
const turnOf = (phase: number) => phase * 2 * Math.PI - Math.PI / 4;

/** Whether that part of a ring is on the far side, behind the moon. */
const isFar = (turn: number) => Math.cos(turn) > 0;

/** A point in the tilted plane, as it lands on the page. */
function project(turn: number, radius: number) {
  const px = radius * Math.sin(turn);
  const py = -radius * Math.cos(turn) * SQUASH;
  return {
    x: f(px * Math.cos(ROLL) - py * Math.sin(ROLL)),
    y: f(px * Math.sin(ROLL) + py * Math.cos(ROLL)),
  };
}

/** Nearer things are drawn a little larger. */
const depthScale = (turn: number) => 1 - 0.16 * Math.cos(turn);

const orbitRadius = (distanceKm: number) => ORBIT + ((distanceKm - MEAN_DISTANCE_KM) / 25_000) * ORBIT_SWING;

/**
 * A closed curve round the plane, given its radius at each of `count` evenly
 * spaced phases, cut into the part behind the moon and the part in front.
 */
function splitRing(count: number, radiusAt: (i: number) => number) {
  const paths = { far: '', near: '' };
  let open: 'far' | 'near' | null = null;
  for (let i = 0; i <= count; i++) {
    const turn = turnOf(i / count);
    const next = turnOf((i + 1) / count);
    const p = project(turn, radiusAt(i % count));
    const side = isFar(turn) ? 'far' : 'near';
    if (open !== side) {
      // Finish the other side on this point too, so the halves meet.
      if (open) paths[open] += `L${p.x} ${p.y}`;
      paths[side] += `M${p.x} ${p.y}`;
      open = side;
    } else {
      paths[side] += `L${p.x} ${p.y}`;
    }
    if (i < count && isFar(next) !== isFar(turn)) {
      const q = project(next, radiusAt((i + 1) % count));
      paths[side] += `L${q.x} ${q.y}`;
      open = null;
    }
  }
  return paths;
}

const DIAL_RING = splitRing(96, () => DIAL);

const TICKS = Array.from({ length: 24 }, (_, i) => i)
  .filter((i) => i % 6 !== 0)
  .map((i) => {
    const turn = turnOf(i / 24);
    const a = project(turn, DIAL);
    const b = project(turn, DIAL + (i % 3 === 0 ? 5.5 : 3));
    return { far: isFar(turn), d: `M${a.x} ${a.y}L${b.x} ${b.y}` };
  });

const QUARTERS = [0, 0.25, 0.5, 0.75].map((phase) => {
  const turn = turnOf(phase);
  return { phase, far: isFar(turn), ...project(turn, DIAL), r: f(4.4 * depthScale(turn)) };
});

/** A quarter mark on the dial, drawn as that phase. */
const QuarterMark: React.FC<(typeof QUARTERS)[number]> = ({ phase, x, y, r }) => (
  <g transform={`translate(${x} ${y})`}>
    <circle className={phase === 0.5 ? 'chart-on' : 'chart-off'} r={r} />
    {phase === 0.25 && <path className="chart-on" d={`M0 ${-r}A${r} ${r} 0 0 1 0 ${r}Z`} />}
    {phase === 0.75 && <path className="chart-on" d={`M0 ${-r}A${r} ${r} 0 0 0 0 ${r}Z`} />}
  </g>
);

/** A line on the near side: cased in the page colour so it reads where it crosses the moon. */
const NearLine: React.FC<{ d: string; className?: string }> = ({ d, className = 'chart-line' }) => (
  <>
    <path className="chart-casing" d={d} />
    <path className={className} d={d} />
  </>
);

type MoonProps = {
  /** The moon right now (useMoonNow), or null while it is not known yet. */
  moon: MoonNow | null;
  className?: string;
};

const Moon: React.FC<MoonProps> = ({ moon, className }) => {
  const id = useId().replace(/:/g, '');

  const shadow = moon ? shadowPath(moon.phase, R) : null;
  const scale = moon ? MEAN_DISTANCE_KM / moon.distanceKm : 1;
  // The face turned east shows more of its eastern edge: features move west.
  const drift = moon
    ? `translate(${f(-R * Math.sin(moon.elon * RADIANS))} ${f(R * Math.sin(moon.elat * RADIANS))})`
    : undefined;

  const orbit = moon ? splitRing(moon.orbit.length, (i) => orbitRadius(moon.orbit[i])) : { far: '', near: '' };
  const now = moon ? turnOf(moon.phase) : 0;
  const nowFar = isFar(now);
  const here = moon ? project(now, orbitRadius(moon.distanceKm)) : null;
  const spokeStart = moon ? project(now, DIAL) : null;
  const spoke = here && spokeStart ? `M${spokeStart.x} ${spokeStart.y}L${here.x} ${here.y}` : '';
  const dot = here && <circle className="chart-dot" cx={here.x} cy={here.y} r={f(3.4 * depthScale(now))} />;

  const live = `chart-live ${moon ? 'is-on' : ''}`;

  return (
    <svg
      className={`moon ${className ?? ''}`}
      viewBox={`${-VIEW_X} ${-VIEW_Y} ${VIEW_X * 2} ${VIEW_Y * 2}`}
      aria-hidden="true"
      focusable="false"
    >
      {moon && <title>{`The moon right now: ${phaseName(moon.phase)}`}</title>}
      <defs>
        <clipPath id={`disc${id}`}>
          <circle r={R} />
        </clipPath>
      </defs>

      {/* ---- behind the moon ---- */}
      <g className="moon-chart chart-far">
        <path className="chart-line" d={DIAL_RING.far} />
        {TICKS.filter((t) => t.far).map((t) => (
          <path key={t.d} className="chart-line" d={t.d} />
        ))}
        {QUARTERS.filter((q) => q.far).map((q) => (
          <QuarterMark key={q.phase} {...q} />
        ))}
        <g className={live}>
          <path className="chart-orbit" d={orbit.far} />
          {nowFar && <path className="chart-line" d={spoke} />}
          {nowFar && dot}
        </g>
      </g>

      {/* ---- the moon itself ---- */}
      <g className="moon-halo">
        {GLOW.map((i) => (
          <circle
            key={i}
            r={R + i * 7}
            style={{ '--fo': 0.025 + (7 - i) * 0.008, '--so': 0.34 - i * 0.042 } as React.CSSProperties}
          />
        ))}
      </g>
      <g transform={moon ? `scale(${scale.toFixed(4)})` : undefined}>
        <circle r={R} className="moon-body" />
        <g clipPath={`url(#disc${id})`}>
          <g className="moon-craters" transform={drift}>
            {CRATERS.map((c) => (
              <circle key={`${c.x},${c.y}`} cx={c.x} cy={c.y} r={c.r} />
            ))}
          </g>
        </g>
        <path
          className="moon-dark"
          d={shadow?.d ?? ''}
          transform={shadow?.mirror ? 'scale(-1 1)' : undefined}
          style={{ opacity: shadow ? 1 : 0 }}
        />
        <circle r={R} className="moon-rim" />
      </g>

      {/* ---- in front of the moon ---- */}
      <g className="moon-chart chart-near">
        <NearLine d={DIAL_RING.near} />
        {TICKS.filter((t) => !t.far).map((t) => (
          <NearLine key={t.d} d={t.d} />
        ))}
        {QUARTERS.filter((q) => !q.far).map((q) => (
          <QuarterMark key={q.phase} {...q} />
        ))}
        <g className={live}>
          {orbit.near && <NearLine d={orbit.near} className="chart-orbit" />}
          {!nowFar && spoke && <NearLine d={spoke} />}
          {!nowFar && dot}
        </g>
      </g>

    </svg>
  );
};

export default Moon;
