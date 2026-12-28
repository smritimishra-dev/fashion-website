// Suggests a size from body measurements.
//
// SAMPLE VALUES: the shop has not given its own size chart yet. The chart and the estimate below are
// invented to be plausible. They must be replaced with the real chart before anyone relies on them.
import { SIZES, type Size } from './products';

export const PLACES = ['bust', 'waist', 'hips'] as const;
export type Place = (typeof PLACES)[number];

/** Around the body, in centimetres. */
export type Measurements = Readonly<Record<Place, number>>;

/** Sample chart: the body for which each size is made. */
export const SIZE_CHART: Readonly<Record<Size, Measurements>> = {
  S: { bust: 82, waist: 66, hips: 90 },
  M: { bust: 88, waist: 72, hips: 96 },
  L: { bust: 94, waist: 78, hips: 102 },
  XL: { bust: 101, waist: 85, hips: 109 },
  XXL: { bust: 108, waist: 92, hips: 116 },
};

// The estimate from height and weight

/**
 * A body of the same weight is slimmer when it is taller. For a simple cylinder the way around it
 * grows with the root of weight / height, so each place gets "perRoot * root + base".
 * Both numbers are chosen to suit the sample chart. They do not come from measured people.
 */
const ESTIMATE: Readonly<Record<Place, { perRoot: number; base: number }>> = {
  bust: { perRoot: 16, base: -8 },
  waist: { perRoot: 17, base: -30 },
  hips: { perRoot: 16, base: -1 },
};

/** Added at the place where clothes usually sit closest. Also a sample value. */
const CLOSEST_ADDS_CM = 5;

export function estimateMeasurements(heightCm: number, weightKg: number, closest: Place | null): Measurements {
  const root = Math.sqrt(weightKg / (heightCm / 100));
  const estimate = (place: Place) =>
    ESTIMATE[place].perRoot * root + ESTIMATE[place].base + (place === closest ? CLOSEST_ADDS_CM : 0);
  return { bust: estimate('bust'), waist: estimate('waist'), hips: estimate('hips') };
}

// From measurements to a size

/** Up to this distance, counted in sizes, a piece sits as designed. */
const AS_DESIGNED = 0.35;
/** From this distance on it is tight or loose. */
const FAR = 0.8;

/** Where a measurement lies in the chart: 0 is exactly S, 1 is exactly M, 1.5 is in the middle of M and L. */
function getPosition(place: Place, cm: number): number {
  const chart = SIZES.map((size) => SIZE_CHART[size][place]);
  // The pair of sizes around the value. Outside the chart the first or last pair goes on in a straight line.
  const next = chart.findIndex((value, index) => index > 0 && (cm <= value || index === chart.length - 1));
  const from = chart[next - 1]!;
  return next - 1 + (cm - from) / (chart[next]! - from);
}

export type Suggestion =
  | { readonly kind: 'size'; readonly size: Size }
  /** "size" is the nearer one of the two. */
  | { readonly kind: 'between'; readonly smaller: Size; readonly larger: Size; readonly size: Size }
  | { readonly kind: 'outside' };

/** The widest place decides, because a piece can be taken in more easily than let out. */
export function suggestSize(measurements: Measurements): Suggestion {
  const position = Math.max(...PLACES.map((place) => getPosition(place, measurements[place])));
  const size = SIZES[Math.round(position)];
  if (!size || position < -0.5) return { kind: 'outside' };

  const smaller = SIZES[Math.floor(position)];
  const larger = SIZES[Math.ceil(position)];
  const isBetween = Math.abs(position - Math.round(position)) > AS_DESIGNED;
  return isBetween && smaller && larger ? { kind: 'between', smaller, larger, size } : { kind: 'size', size };
}

// How a size sits

export type FitWord = 'tight' | 'close' | 'as designed' | 'relaxed' | 'loose';

export interface Fit {
  /** Counted in sizes: below 0 is closer than designed, above 0 is wider. */
  readonly distance: number;
  readonly word: FitWord;
}

function describeFit(distance: number): FitWord {
  if (Math.abs(distance) <= AS_DESIGNED) return 'as designed';
  if (distance < 0) return distance <= -FAR ? 'tight' : 'close';
  return distance >= FAR ? 'loose' : 'relaxed';
}

export function getFit(size: Size, place: Place, cm: number): Fit {
  const distance = SIZES.indexOf(size) - getPosition(place, cm);
  return { distance, word: describeFit(distance) };
}
