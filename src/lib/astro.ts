// The moon at a given moment, computed with astronomy-engine. Pure maths: it
// needs a time and nothing else. No location, no network.
//
// This module pulls in the whole library, so the browser only loads it on
// demand (see useMoonNow in moon.ts). Build-time code can import it directly.
import { Body, Illumination, Libration, MoonPhase } from 'astronomy-engine';

export type MoonData = {
  /** 0 is a new moon, 0.25 first quarter, 0.5 full, 0.75 last quarter. */
  phase: number;
  /** Share of the disc that is lit, 0 to 1. */
  lit: number;
  /** Libration in degrees: how far the face is turned east (+) or west (-)… */
  elon: number;
  /** …and north (+) or south (-), as seen from the centre of the Earth. */
  elat: number;
  /** Distance between the centres of the Earth and the Moon. */
  distanceKm: number;
};

const round = (value: number, digits: number) => Number(value.toFixed(digits));

export function moonAt(when: Date): MoonData {
  const libration = Libration(when);
  return {
    phase: round(MoonPhase(when) / 360, 4) % 1,
    lit: round(Illumination(Body.Moon, when).phase_fraction, 3),
    elon: round(libration.elon, 2),
    elat: round(libration.elat, 2),
    distanceKm: Math.round(libration.dist_km),
  };
}

const SYNODIC_MONTH_DAYS = 29.530588853;
const DAY_MS = 86_400_000;

/**
 * The Earth-Moon distance, in km, at evenly spaced phases through the lunation
 * that contains `when`: entry 0 is its new moon, the middle one its full moon.
 * The times are placed with the mean length of a month, which is close enough
 * to draw a curve from.
 */
export function distancesThisLunation(when: Date, phaseNow: number, samples = 72): number[] {
  return Array.from({ length: samples }, (_, i) => {
    const days = (i / samples - phaseNow) * SYNODIC_MONTH_DAYS;
    return Math.round(Libration(new Date(when.getTime() + days * DAY_MS)).dist_km);
  });
}

/** The moon at noon UTC on a calendar day, given as YYYY-MM-DD. */
export function moonOnDay(isoDate: string): MoonData {
  const when = new Date(`${String(isoDate).slice(0, 10)}T12:00:00Z`);
  return moonAt(Number.isNaN(when.getTime()) ? new Date(0) : when);
}
