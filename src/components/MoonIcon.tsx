import React from 'react';
import { phaseName, shadowPath } from '@/lib/moon';

// A small moon in the phase it had on a given day. Used in front of a post's
// title, for the day the post was published. The phase is worked out when the
// site is built (moonOnDay in lib/astro.ts) and handed in.
const R = 10;
const CRATERS = [
  { x: -3.3, y: -2, r: 1.3 },
  { x: 2.3, y: 1.3, r: 1.7 },
  { x: -1, y: 3.7, r: 1 },
  { x: 4.3, y: -3.3, r: 0.7 },
];

type MoonIconProps = {
  /** YYYY-MM-DD */
  date: string;
  /** The moon's phase on that day: 0 new, 0.5 full. */
  phase: number;
  /** Draw craters too. Only worth it when the icon is shown large. */
  craters?: boolean;
};

const MoonIcon: React.FC<MoonIconProps> = ({ date, phase, craters }) => {
  const shadow = shadowPath(phase, R);
  const label = `The moon on ${date}: ${phaseName(phase)}`;

  return (
    <svg className="moon-icon" viewBox="-11 -11 22 22" role="img" aria-label={label}>
      <title>{label}</title>
      <circle r={R} className="moon-body" />
      {craters && (
        <g className="moon-craters">
          {CRATERS.map((c) => (
            <circle key={`${c.x},${c.y}`} cx={c.x} cy={c.y} r={c.r} />
          ))}
        </g>
      )}
      <path className="moon-dark" d={shadow.d} transform={shadow.mirror ? 'scale(-1 1)' : undefined} />
      <circle r={R} className="moon-icon-rim" />
    </svg>
  );
};

export default MoonIcon;
