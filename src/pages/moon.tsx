import React, { useEffect, useState } from 'react';
import Moon from '@/components/Moon';
import MoonIcon from '@/components/MoonIcon';
import PageHeader from '@/components/PageHeader';
import Seo from '@/components/Seo';
import SkyGlyph from '@/components/SkyGlyph';
import type { MoonAhead, SkyBody } from '@/lib/astro';
import { MEAN_DISTANCE_KM, SYNODIC_MONTH_DAYS, phaseName, planetNearMoon, useMoonNow } from '@/lib/moon';

// The moon chart from the side column, large, with what it shows written out:
// the moon right now, how to read the rings, what comes next, the coming
// month, and where the Sun and the planets stand. Everything is worked out in
// the visitor's browser from their clock (src/lib/astro.ts); nothing is asked
// of them and nothing is sent anywhere.

const QUARTERS = ['new moon', 'first quarter', 'full moon', 'last quarter'];
const QUARTER_PHASE = [0, 0.25, 0.5, 0.75];

const fmt = (iso: string, withTime = true) =>
  new Intl.DateTimeFormat('en-GB', {
    weekday: 'short',
    day: 'numeric',
    month: 'short',
    year: 'numeric',
    ...(withTime ? { hour: '2-digit', minute: '2-digit' } : {}),
  }).format(new Date(iso));
const day = (iso: string) => iso.slice(0, 10);
const km = (n: number) => `${n.toLocaleString('en-US')} km`;
const signed = (n: number, plus: string, minus: string) => `${Math.abs(n).toFixed(1)}° ${n >= 0 ? plus : minus}`;

/** Where to look for a body, from how far round the sky it is from the Sun. */
function whereToLook(turn: number): string {
  const degrees = turn * 360;
  if (degrees < 15 || degrees > 345) return 'too close to the Sun to see';
  if (degrees < 165) return 'evening sky, after sunset';
  if (degrees <= 195) return 'opposite the Sun, up all night';
  return 'morning sky, before sunrise';
}

const elongation = (turn: number) => {
  const degrees = turn * 360;
  return degrees <= 180 ? `${Math.round(degrees)}° east of the Sun` : `${Math.round(360 - degrees)}° west of the Sun`;
};

const SYMBOLS: SkyBody['name'][] = ['Sun', 'Mercury', 'Venus', 'Mars', 'Jupiter', 'Saturn'];

const MoonPage: React.FC = () => {
  const moon = useMoonNow();
  const [ahead, setAhead] = useState<MoonAhead | null>(null);

  useEffect(() => {
    let cancelled = false;
    import('@/lib/astro')
      .then(({ moonAhead }) => {
        if (!cancelled) setAhead(moonAhead(new Date()));
      })
      .catch(() => {});
    return () => {
      cancelled = true;
    };
  }, []);

  const neighbour = moon ? planetNearMoon(moon) : null;
  const offMean = moon ? moon.distanceKm - MEAN_DISTANCE_KM : 0;

  return (
    <>
      <Seo title="praisethemoon — the moon" description="The moon right now, and how to read the chart in the corner of this site." path="/moon" />

      <PageHeader title="The moon" subtitle="right now, and how to read the chart in the corner" />

      <div className="moon-stage">
        <Moon moon={moon} />
      </div>

      <section>
        <h2 className="sec">Right now</h2>
        {moon ? (
          <dl className="facts">
            <dt>phase</dt>
            <dd>
              {phaseName(moon.phase)}, {Math.round(moon.lit * 100)}% lit
            </dd>
            <dt>age</dt>
            <dd>
              day {(moon.phase * SYNODIC_MONTH_DAYS).toFixed(1)} of {SYNODIC_MONTH_DAYS.toFixed(1)}, counted from the new moon
            </dd>
            <dt>distance</dt>
            <dd>
              {km(moon.distanceKm)}, {km(Math.abs(offMean))} {offMean < 0 ? 'nearer' : 'farther'} than on average
            </dd>
            <dt>in the sky</dt>
            <dd>
              in {moon.sky.constellation}
              {neighbour && `, near ${neighbour}`}
            </dd>
            <dt>libration</dt>
            <dd>
              the face is turned {signed(moon.elon, 'east', 'west')} and {signed(moon.elat, 'north', 'south')}
            </dd>
          </dl>
        ) : (
          <p className="hiatus">reading your clock…</p>
        )}
      </section>

      <section>
        <h2 className="sec">Reading the chart</h2>
        <dl className="facts facts--wide">
          <dt>the disc</dt>
          <dd>
            The moon as it looks today from the northern half of the Earth: its phase, a little larger when it is near, and
            its craters shifted by the libration, the slow nod and shake of its face.
          </dd>
          <dt>the inner ring</dt>
          <dd>
            A dial for the phase. One turn is one month of the moon. The four small moons mark new moon, first quarter, full
            moon and last quarter, and the spoke points at today.
          </dd>
          <dt>the thick curve</dt>
          <dd>
            The moon&apos;s distance all the way round this month: further out where it is further away. The dot on it is
            the moon now.
          </dd>
          <dt>the dotted ring</dt>
          <dd>
            The sky. The Sun and the five planets you can see without a telescope sit where they are today, measured from
            the Sun the same way the dial measures the moon. A planet at the end of the dashed line is next to the moon
            tonight.
          </dd>
          <dt>the symbols</dt>
          <dd className="symbols">
            {SYMBOLS.map((name) => (
              <span key={name}>
                <SkyGlyph name={name} /> {name}
              </span>
            ))}
          </dd>
        </dl>
        <p className="note">
          The rings are centred on the Earth, and so are the numbers: this is the view from the middle of the planet, which
          is why the page never asks where you are. The big moon in the middle is a portrait, not a position.
        </p>
      </section>

      <section>
        <h2 className="sec">Coming up</h2>
        {ahead ? (
          <>
            <dl className="facts">
              {ahead.quarters.map((q) => (
                <React.Fragment key={q.time}>
                  <dt className="with-icon">
                    <MoonIcon date={day(q.time)} phase={QUARTER_PHASE[q.quarter]} />
                    {QUARTERS[q.quarter]}
                  </dt>
                  <dd>{fmt(q.time)}</dd>
                </React.Fragment>
              ))}
              <dt>nearest</dt>
              <dd>
                {fmt(ahead.perigee.time)}, at {km(ahead.perigee.km)}
              </dd>
              <dt>farthest</dt>
              <dd>
                {fmt(ahead.apogee.time)}, at {km(ahead.apogee.km)}
              </dd>
              <dt>lunar eclipse</dt>
              <dd>
                {fmt(ahead.lunarEclipse.time)}, {ahead.lunarEclipse.kind}
              </dd>
              <dt>solar eclipse</dt>
              <dd>
                {fmt(ahead.solarEclipse.time)}, {ahead.solarEclipse.kind}
              </dd>
            </dl>
            <p className="note">
              Times are in your clock&apos;s time zone. A lunar eclipse can be seen from wherever the moon is up at that
              hour; a solar eclipse only from a strip of the Earth.
            </p>
          </>
        ) : (
          <p className="hiatus">working it out…</p>
        )}
      </section>

      <section>
        <h2 className="sec">The next thirty days</h2>
        {ahead ? (
          <ol className="moon-days">
            {ahead.days.map((d) => (
              <li key={d.time}>
                <MoonIcon date={day(d.time)} phase={d.phase} />
                <span>{new Date(d.time).getDate()}</span>
              </li>
            ))}
          </ol>
        ) : (
          <p className="hiatus">working it out…</p>
        )}
      </section>

      <section>
        <h2 className="sec">The sky ring today</h2>
        {moon ? (
          <div className="overflow-x-auto">
            <table className="sky-table">
              <tbody>
                {moon.sky.bodies.map((body) => (
                  <tr key={body.name}>
                    <th scope="row">
                      <SkyGlyph name={body.name} /> {body.name}
                    </th>
                    <td>in {body.constellation}</td>
                    <td>{body.name === 'Sun' ? 'where the new moon mark is' : elongation(body.turn)}</td>
                    <td>{body.name === 'Sun' ? '' : whereToLook(body.turn)}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        ) : (
          <p className="hiatus">reading your clock…</p>
        )}
      </section>
    </>
  );
};

export default MoonPage;
