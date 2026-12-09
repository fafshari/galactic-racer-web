import { describe, expect, it } from 'vitest';
import { readable, readCurve, snapX, valueAt } from './curve.ts';

const chart = {
  base: [[0, 20], [100, 40], [200, 80]],
  value: [[0, 20], [100, 30], [200, 60]],
} as const;

describe('valueAt', () => {
  it('reads the drawn line between points, and holds the end values outside the range', () => {
    expect(valueAt(chart.base, 50)).toBe(30);
    expect(valueAt(chart.base, 150)).toBe(60);
    expect(valueAt(chart.base, -10)).toBe(20);
    expect(valueAt(chart.base, 500)).toBe(80);
    expect(valueAt([], 5)).toBeNull();
  });
});

describe('readCurve', () => {
  it('says the reading as a sentence, with the before value when the build changes it', () => {
    expect(readCurve(chart, ['Speed (km/h)', 'Turn radius (m)'], 150)?.sentence).toBe('At 150 km/h, turn radius is 45 m with this build (was 60 m).');
  });

  it('says when the build leaves that point alone', () => {
    expect(readCurve(chart, ['Speed (km/h)', 'Turn radius (m)'], 0)?.sentence).toBe('At 0 km/h, turn radius is 20 m, the same as before.');
  });

  it('words axes without units, with wordy units, and with symbol units', () => {
    const flat = { base: [[0, 0.5], [1, 1]], value: [[0, 0.5], [1, 1]] } as const;
    expect(readCurve(flat, ['Throttle', 'Effect strength'], 0.5)?.sentence).toBe('At throttle 0.5, effect strength is 0.75, the same as before.');
    expect(readCurve(flat, ['Speed (fraction of top)', 'Cooling rate'], 0.5)?.sentence).toBe('At speed 0.5 (fraction of top), cooling rate is 0.75, the same as before.');
    expect(readCurve({ base: [[0, 10]], value: [[0, 12]] }, ['Knock-outs', 'Chance (%)'], 2)?.sentence).toBe('At knock-outs 2, chance is 12% with this build (was 10%).');
  });
});

describe('readable and snapX', () => {
  it('rounds numbers the way a player reads them', () => {
    expect(readable(482.37)).toBe('482');
    expect(readable(42.137)).toBe('42.1');
    expect(readable(1.2345)).toBe('1.23');
    expect(readable(-0.4)).toBe('−0.4');
    expect(readable(-0.0001)).toBe('0');
  });

  it('snaps to about a hundredth of the axis range, inside it', () => {
    expect(snapX(123.456, 0, 800)).toBe(123);
    expect(snapX(0.4567, 0, 1)).toBe(0.46);
    expect(snapX(900, 0, 800)).toBe(800);
    expect(snapX(5, 3, 3)).toBe(3);
  });
});
