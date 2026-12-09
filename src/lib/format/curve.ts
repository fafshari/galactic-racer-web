// Reading a curve chart at any input value, for the chart's hover readout (CurveChart).
import { axisParts, unitSuffix, type CurveChart } from './format.ts';

type Points = CurveChart['base'];

/**
 * The curve's value at x, read straight off the drawn line: linear between points, and flat past either end (the
 * game holds a curve's first and last values outside its range).
 */
export function valueAt(points: Points, x: number): number | null {
  const first = points[0];
  const last = points[points.length - 1];
  if (!first || !last) return null;
  if (x <= first[0]) return first[1];
  if (x >= last[0]) return last[1];
  for (let i = 1; i < points.length; i++) {
    const a = points[i - 1];
    const b = points[i];
    if (!a || !b || x > b[0]) continue;
    return b[0] === a[0] ? b[1] : a[1] + ((x - a[0]) / (b[0] - a[0])) * (b[1] - a[1]);
  }
  return last[1];
}

/** A number as a player reads it: whole numbers for big values, a few decimals for small ones. */
export function readable(n: number): string {
  const abs = Math.abs(n);
  const digits = abs >= 100 ? 0 : abs >= 10 ? 1 : abs >= 1 ? 2 : 3;
  const s = String(+n.toFixed(digits));
  return s === '-0' ? '0' : s.replace('-', '−');
}

/** Where along the input axis a reading is: "At 150 km/h", "At throttle 0.5", "At speed 0.5 (fraction of top)". */
function whereText(axis: string, x: number): string {
  const [name, unit] = axisParts(axis);
  const value = readable(x);
  if (!unit) return `At ${name.toLowerCase()} ${value}`;
  if (/\s/.test(unit)) return `At ${name.toLowerCase()} ${value} (${unit})`;
  return `At ${value}${unitSuffix(unit)}`;
}

export interface CurveReading {
  x: number;
  before: number;
  after: number;
  /** e.g. "At 150 km/h, turn radius is 42 m with this build (was 48 m)." */
  sentence: string;
}

/** The before and after values at x, said as one short sentence. */
export function readCurve(chart: CurveChart, axes: readonly [string, string], x: number): CurveReading | null {
  const before = valueAt(chart.base, x);
  const after = valueAt(chart.value, x);
  if (before === null || after === null) return null;
  const [name, unit] = axisParts(axes[1]);
  const of = (y: number): string => `${readable(y)}${unitSuffix(unit)}`;
  const what = `${whereText(axes[0], x)}, ${name.toLowerCase()} is ${of(after)}`;
  const sentence = readable(before) === readable(after) ? `${what}, the same as before.` : `${what} with this build (was ${of(before)}).`;
  return { x, before, after, sentence };
}

/** x rounded to a step that suits the axis (about a hundredth of its range), so readings land on tidy numbers. */
export function snapX(x: number, x0: number, x1: number): number {
  const range = x1 - x0;
  if (!(range > 0)) return x0;
  const step = 10 ** Math.floor(Math.log10(range / 100));
  const snapped = Math.round(x / step) * step;
  return Math.min(x1, Math.max(x0, +snapped.toFixed(10)));
}
