// @vitest-environment jsdom
import { describe, expect, it } from 'vitest';
import { fireEvent, render } from '@testing-library/svelte';
import CurveChart from './CurveChart.svelte';

const props = {
  chart: { base: [[0, 20], [100, 40], [200, 80]], value: [[0, 20], [100, 30], [200, 60]] },
  axes: ['Speed (km/h)', 'Turn radius (m)'],
  label: 'Turning circle by speed',
} as const;

describe('CurveChart', () => {
  it('reads the curve as a sentence with the arrow keys, and clears the reading on blur', async () => {
    const { container } = render(CurveChart, props);
    const plot = container.querySelector('[role="slider"]');
    if (!plot) throw new Error('no slider');
    await fireEvent.keyDown(plot, { key: 'End' });
    expect(plot.getAttribute('aria-valuetext')).toBe('At 200 km/h, turn radius is 60 m with this build (was 80 m).');
    expect(container.querySelector('.note')?.textContent).toBe('At 200 km/h, turn radius is 60 m with this build (was 80 m).');
    await fireEvent.keyDown(plot, { key: 'Home' });
    expect(plot.getAttribute('aria-valuetext')).toBe('At 0 km/h, turn radius is 20 m, the same as before.');
    await fireEvent.keyDown(plot, { key: 'ArrowRight' });
    expect(plot.getAttribute('aria-valuenow')).toBe('4');
    await fireEvent.blur(plot);
    expect(container.querySelector('.note')).toBeNull();
  });
});
