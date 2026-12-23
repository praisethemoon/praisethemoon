import { useEffect, useState } from 'react';
import type { MoonData, Sky, SkyBody } from './astro';

// Drawing helpers for the moon, and the hook that knows today's moon.
// The astronomy itself is in astro.ts.

export const MEAN_DISTANCE_KM = 384_400;
export const SYNODIC_MONTH_DAYS = 29.530588853;

/** The moon right now, its distance all the way round this lunation, and the sky around it. */
export type MoonNow = MoonData & { orbit: number[]; sky: Sky };

/** The planet the moon stands closest to, if one is within about a hand's width of it. */
export function planetNearMoon(moon: MoonNow): SkyBody['name'] | null {
  let best: SkyBody['name'] | null = null;
  let bestGap = 8 / 360;
  for (const body of moon.sky.bodies) {
    if (body.name === 'Sun') continue;
    const apart = Math.abs(body.turn - moon.phase);
    const gap = Math.min(apart, 1 - apart);
    if (gap < bestGap) {
      best = body.name;
      bestGap = gap;
    }
  }
  return best;
}

/** How many whole lunar months have passed since a day (YYYY-MM-DD), as of `now` in milliseconds. */
export function moonsSince(isoDate: string, now: number): number {
  const then = Date.parse(`${String(isoDate).slice(0, 10)}T12:00:00Z`);
  if (Number.isNaN(then)) return 0;
  return Math.max(0, Math.floor((now - then) / 86_400_000 / SYNODIC_MONTH_DAYS));
}

export function phaseName(phase: number): string {
  if (phase < 0.03 || phase >= 0.97) return 'new moon';
  if (phase < 0.22) return 'waxing crescent';
  if (phase < 0.28) return 'first quarter';
  if (phase < 0.47) return 'waxing gibbous';
  if (phase < 0.53) return 'full moon';
  if (phase < 0.72) return 'waning gibbous';
  if (phase < 0.78) return 'last quarter';
  return 'waning crescent';
}

/**
 * Outline of the unlit part of a moon of the given radius, centred on 0,0, as
 * seen from the northern hemisphere: a waxing moon is dark on the left. For a
 * waning moon the same outline is mirrored (`mirror` is true).
 */
export function shadowPath(phase: number, radius: number): { d: string; mirror: boolean } {
  const waxing = phase <= 0.5;
  const p = waxing ? phase : 1 - phase;
  const k = Math.cos(2 * Math.PI * p); // 1 new, 0 half, -1 full
  // Rounded, so the server and the browser print the same number.
  const rx = Math.round(Math.abs(k) * radius * 100) / 100;
  // Down the dark limb on the left, then back up along the terminator: it
  // bulges right while the moon is a crescent, left once it is gibbous.
  const d = `M0 ${-radius}A${radius} ${radius} 0 0 0 0 ${radius}A${rx} ${radius} 0 0 ${k > 0 ? 0 : 1} 0 ${-radius}Z`;
  return { d, mirror: !waxing };
}

/**
 * The moon right now, from the visitor's own clock. Null on the server and
 * until the astronomy code has loaded; it is fetched only when this is used.
 */
export function useMoonNow(): MoonNow | null {
  const [moon, setMoon] = useState<MoonNow | null>(null);
  useEffect(() => {
    let cancelled = false;
    import('./astro')
      .then(({ moonAt, distancesThisLunation, skyAt }) => {
        if (cancelled) return;
        const now = new Date();
        const data = moonAt(now);
        setMoon({ ...data, orbit: distancesThisLunation(now, data.phase), sky: skyAt(now) });
      })
      .catch(() => {
        // Without it the moon simply stays full.
      });
    return () => {
      cancelled = true;
    };
  }, []);
  return moon;
}
