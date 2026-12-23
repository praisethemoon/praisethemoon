import React, { useId } from 'react';
import { MEAN_DISTANCE_KM, phaseName, shadowPath, type MoonNow } from '@/lib/moon';
import type { SkyBody } from '@/lib/astro';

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
//   sky ring     outermost, dotted: the Sun and the five planets you can see
//                without a telescope, each as its old symbol, placed by how far
//                round the sky it is from the Sun. That is the measure the dial
//                uses for the moon, so the Sun sits by the new moon mark, and a
//                planet in line with the spoke is beside the moon in the sky
//                tonight. The dashed line carries the spoke on out to the ring,
//                to the moon's own place on it.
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
const RADIANS = Math.PI / 180;

// Half the size of the drawing: just enough for the sky ring and the symbols on it.
const VIEW_X = 108;
const VIEW_Y = 58;

// The tilted plane the rings lie in.
const SQUASH = 0.42; // how flat a circle in that plane looks: 1 face-on, 0 edge-on
const ROLL = -18 * RADIANS; // and the plane is turned a little, right side up
const DIAL = 58;
const ORBIT = 88; // radius of the curve at the moon's mean distance…
const ORBIT_SWING = 6.5; // …and how far it moves for 25,000 km nearer or further
const SKY = 107;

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
const SKY_RING = splitRing(96, () => SKY);

// The old symbols, drawn as lines in a box about 8 units across.
const ring = (cx: number, cy: number, r: number) =>
  `M${cx - r} ${cy}a${r} ${r} 0 1 0 ${2 * r} 0a${r} ${r} 0 1 0 ${-2 * r} 0`;
export const GLYPHS: Record<SkyBody['name'], string> = {
  Sun: ring(0, 0, 3.4),
  Mercury: `${ring(0, -0.4, 1.9)}M-1.9 -4.2A1.9 1.9 0 0 0 1.9 -4.2M0 1.5V4.4M-1.5 3H1.5`,
  Venus: `${ring(0, -1.4, 2.3)}M0 0.9V4.4M-1.7 2.7H1.7`,
  Mars: `${ring(-0.9, 0.9, 2.3)}M0.75 -0.75L3.4 -3.4M1.2 -3.4H3.4V-1.2`,
  Jupiter: 'M-3 -2.4C-2.2 -4.2 0.6 -4 0.3 -1.8C0.1 -0.4 -1.6 0.9 -3.1 1.6H3.2M1.5 -3.8V4.2',
  Saturn: 'M-1.7 -4.2V2.2M-3 -2.7H-0.2M-1.7 0.2C-0.9 -1.6 2.1 -1.5 1.8 0.6C1.6 1.8 0.5 2.4 0.9 3.4C1.2 4.2 2.2 4.1 2.8 3.4',
};

/**
 * Where each body goes on the sky ring. Two that are close in the sky would
 * print on top of each other, so those are eased apart along the ring, a
 * fraction of a degree at a time, until both can be read. The Sun stays put.
 */
function placeSky(bodies: SkyBody[]) {
  const placed = bodies.map((b) => ({ name: b.name, turn: turnOf(b.turn) }));
  const ROOM = 9.5;
  for (let pass = 0; pass < 80; pass++) {
    let moved = false;
    for (let i = 0; i < placed.length; i++) {
      for (let j = i + 1; j < placed.length; j++) {
        const a = project(placed[i].turn, SKY);
        const b = project(placed[j].turn, SKY);
        if (Math.hypot(a.x - b.x, a.y - b.y) >= ROOM) continue;
        // Which way round is j from i, by the shorter way?
        const way = Math.sin(placed[j].turn - placed[i].turn) >= 0 ? 1 : -1;
        const step = 0.5 * RADIANS;
        if (placed[i].name === 'Sun') placed[j].turn += way * step * 2;
        else {
          placed[i].turn -= way * step;
          placed[j].turn += way * step;
        }
        moved = true;
      }
    }
    if (!moved) break;
  }
  return placed.map((p) => ({
    name: p.name,
    far: isFar(p.turn),
    ...project(p.turn, SKY),
    scale: f(depthScale(p.turn)),
  }));
}

/**
 * A body on the sky ring: a gap in the ring, and its symbol in the gap. Its
 * name shows above it while the pointer is on it; the browser's own tooltip is
 * too slow and too unreliable on a target this small.
 */
const SkyMark: React.FC<ReturnType<typeof placeSky>[number]> = ({ name, x, y, scale }) => (
  <g className="chart-mark" transform={`translate(${x} ${y}) scale(${scale})`}>
    <circle className="chart-hit" r={9} />
    <circle className="chart-gap" r={5.6} />
    <path className="chart-glyph" d={GLYPHS[name]} />
    {name === 'Sun' && <circle className="chart-on" r={1} />}
    <text className="chart-name" y={-9} textAnchor="middle">
      {name}
    </text>
  </g>
);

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
  // The moon's place right now. It says so when pointed at, like the planets do.
  const dot = here && (
    <g className="chart-mark" transform={`translate(${here.x} ${here.y})`}>
      <circle className="chart-hit" r={9} />
      <circle className="chart-dot" r={f(3.4 * depthScale(now))} />
      <text className="chart-name" y={-8} textAnchor="middle">
        Moon
      </text>
    </g>
  );

  // The moon's own place on the sky ring, and everything else that is on it.
  const tickFrom = project(now, moon ? orbitRadius(moon.distanceKm) + 6 : SKY);
  const tickTo = project(now, SKY);
  const tick = moon ? `M${tickFrom.x} ${tickFrom.y}L${tickTo.x} ${tickTo.y}` : '';
  const sky = moon ? placeSky(moon.sky.bodies) : [];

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
        <path className="chart-line chart-sky" d={SKY_RING.far} />
        <g className={live}>
          <path className="chart-orbit" d={orbit.far} />
          {nowFar && <path className="chart-line" d={spoke} />}
          {nowFar && dot}
          {nowFar && <path className="chart-line chart-bearing" d={tick} />}
          {sky.filter((s) => s.far).map((s) => (
            <SkyMark key={s.name} {...s} />
          ))}
        </g>
      </g>

      {/* ---- the moon itself ---- */}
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
        <path className="chart-line chart-sky" d={SKY_RING.near} />
        <g className={live}>
          {!nowFar && tick && <path className="chart-line chart-bearing" d={tick} />}
          {sky.filter((s) => !s.far).map((s) => (
            <SkyMark key={s.name} {...s} />
          ))}
        </g>
      </g>

    </svg>
  );
};

export default Moon;
