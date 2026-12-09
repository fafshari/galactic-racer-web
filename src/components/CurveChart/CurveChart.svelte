<script lang="ts">
  import type { CurveChart } from '~/lib/format/format.ts';
  import { fmt } from '~/lib/format/format.ts';
  import { readCurve, snapX } from '~/lib/format/curve.ts';

  interface Props {
    chart: CurveChart;
    /** [input, output] axis names, e.g. ["Speed (km/h)", "Turn radius (m)"]. */
    axes: readonly [string, string];
    /** Text alternative: what changed. */
    label: string;
  }

  const { chart, axes, label }: Props = $props();

  // drawing area inside a 300×150 box, leaving room for the axis numbers
  const W = 300;
  const H = 150;
  const PAD = { left: 40, right: 10, top: 10, bottom: 30 };
  const all = $derived([...chart.base, ...chart.value]);
  const xs = $derived(all.map((p) => p[0]));
  const ys = $derived(all.map((p) => p[1]));
  const x0 = $derived(Math.min(...xs));
  const x1 = $derived(Math.max(...xs));
  const y0 = $derived(Math.min(...ys));
  const y1 = $derived(Math.max(...ys));
  const sx = (x: number): number => PAD.left + ((x - x0) / (x1 - x0 || 1)) * (W - PAD.left - PAD.right);
  const sy = (y: number): number => H - PAD.bottom - ((y - y0) / (y1 - y0 || 1)) * (H - PAD.top - PAD.bottom);
  const line = (pts: readonly (readonly [number, number])[]): string => pts.map(([x, y]) => `${String(sx(x))},${String(sy(y))}`).join(' ');

  // The hover readout: where the pointer (or arrow keys) sits along the input axis, read as one sentence.
  let hoverX = $state<number | null>(null);
  const reading = $derived(hoverX === null ? null : readCurve(chart, axes, hoverX));
  const step = $derived(snapX(x0 + (x1 - x0) / 50, x0, x1) - x0 || (x1 - x0) / 50);
  // where the note sits, as a share of the chart's width; it hugs the nearer edge near either end
  const notePos = $derived(reading ? (sx(reading.x) / W) * 100 : 0);

  function fromPointer(e: PointerEvent): void {
    const box = (e.currentTarget as SVGSVGElement).getBoundingClientRect();
    const px = ((e.clientX - box.left) / box.width) * W;
    const x = x0 + ((px - PAD.left) / (W - PAD.left - PAD.right)) * (x1 - x0);
    hoverX = snapX(x, x0, x1);
  }

  function onKey(e: KeyboardEvent): void {
    const from = hoverX ?? x0;
    const next = e.key === 'ArrowRight' || e.key === 'ArrowUp' ? from + step
      : e.key === 'ArrowLeft' || e.key === 'ArrowDown' ? from - step
      : e.key === 'Home' ? x0
      : e.key === 'End' ? x1
      : null;
    if (next === null) return;
    e.preventDefault();
    hoverX = snapX(next, x0, x1);
  }
</script>

<figure class="curve-chart">
  <!-- The chart is a slider over its input axis: hover, tap or use the arrow keys to read it at any point. -->
  <svg
    class="plot"
    viewBox={`0 0 ${String(W)} ${String(H)}`}
    role="slider"
    tabindex="0"
    aria-label={`${label}. Move along the curve to read it.`}
    aria-valuemin={x0}
    aria-valuemax={x1}
    aria-valuenow={reading?.x ?? x0}
    aria-valuetext={reading?.sentence ?? 'Hover or use the arrow keys to read the curve.'}
    onpointermove={fromPointer}
    onpointerdown={fromPointer}
    onpointerleave={(e: PointerEvent) => { if (e.pointerType === 'mouse') hoverX = null; }}
    onkeydown={onKey}
    onblur={() => (hoverX = null)}
  >
    <line class="axis" x1={PAD.left} y1={H - PAD.bottom} x2={W - PAD.right} y2={H - PAD.bottom} />
    <line class="axis" x1={PAD.left} y1={PAD.top} x2={PAD.left} y2={H - PAD.bottom} />
    <text class="tick" x={PAD.left - 4} y={sy(y1) + 4} text-anchor="end">{fmt(y1)}</text>
    <text class="tick" x={PAD.left - 4} y={sy(y0) + 4} text-anchor="end">{fmt(y0)}</text>
    <text class="tick" x={sx(x0)} y={H - PAD.bottom + 13} text-anchor="start">{fmt(x0)}</text>
    <text class="tick" x={sx(x1)} y={H - PAD.bottom + 13} text-anchor="end">{fmt(x1)}</text>
    <text class="name" x={(PAD.left + W - PAD.right) / 2} y={H - 3} text-anchor="middle">{axes[0]}</text>
    <polyline class="before" points={line(chart.base)} />
    <polyline class="after" points={line(chart.value)} />
    {#each chart.value as [x, y], i (i)}<circle class="dot" cx={sx(x)} cy={sy(y)} r="2.5" />{/each}
    {#if reading}
      <line class="guide" x1={sx(reading.x)} y1={PAD.top} x2={sx(reading.x)} y2={H - PAD.bottom} />
      <circle class="mark -before" cx={sx(reading.x)} cy={sy(reading.before)} r="3" />
      <circle class="mark -after" cx={sx(reading.x)} cy={sy(reading.after)} r="3.5" />
    {/if}
  </svg>
  {#if reading}
    <p class={['note', notePos < 30 && '-start', notePos > 70 && '-end']} style:left={`${String(notePos)}%`} aria-hidden="true">{reading.sentence}</p>
  {/if}
  <figcaption class="legend">
    <span class="key -before">Before</span><span class="key -after">With this build</span><span class="axis-name">↑ {axes[1]}</span>
  </figcaption>
</figure>

<style lang="scss">
  // A small before/after line chart of one curve: dashed grey before, accent with this build.
  .curve-chart {
    position: relative;
    display: grid;
    gap: 4px;
    max-width: 360px;
    margin: 0;
  }

  .curve-chart > .plot {
    width: 100%;
    height: auto;
    overflow: visible;
    cursor: crosshair;
    touch-action: pan-y; // a sideways drag reads the curve; vertical drags still scroll the page

    &:focus-visible {
      outline: 2px solid var(--color-accent);
      outline-offset: 4px;
      border-radius: var(--radius-sm);
    }

    .guide {
      stroke: var(--color-muted);
      stroke-dasharray: 2 2;
    }

    .mark {
      stroke: var(--color-panel);
      stroke-width: 1.5;
    }

    .mark.-before {
      fill: var(--color-muted);
    }

    .mark.-after {
      fill: var(--color-accent);
    }

    .axis {
      stroke: var(--color-line);
    }

    .tick,
    .name {
      fill: var(--color-muted);
      font: 10px var(--font-mono);
    }

    .name {
      font: italic 500 11px var(--font-label);
    }

    .before {
      fill: none;
      stroke: var(--color-muted);
      stroke-dasharray: 4 3;
      stroke-width: 1.5;
    }

    .after {
      fill: none;
      stroke: var(--color-accent);
      stroke-width: 2;
    }

    .dot {
      fill: var(--color-accent);
    }
  }

  // the reading, floating above the chart at the pointer; it keeps inside the chart near either edge
  .curve-chart > .note {
    position: absolute;
    bottom: calc(100% + 6px);
    z-index: 1;
    width: max-content;
    max-width: min(240px, 100%);
    margin: 0;
    padding: 6px 9px;
    border: 1px solid var(--color-line);
    border-radius: var(--radius-md);
    background: var(--color-panel);
    box-shadow: 0 8px 24px rgb(0 0 0 / 18%); // as InfoTip
    color: var(--color-fg);
    font: 500 13px/1.35 var(--font-body);
    pointer-events: none;
    transform: translateX(-50%);

    &.-start {
      transform: translateX(-10%);
    }

    &.-end {
      transform: translateX(-90%);
    }
  }

  .curve-chart > .legend {
    display: flex;
    flex-wrap: wrap;
    gap: 4px 12px;
    color: var(--color-muted);
    font: italic 500 12px var(--font-label);

    .key::before {
      display: inline-block;
      width: 14px;
      margin-right: 4px;
      vertical-align: middle;
      border-top: 2px solid var(--color-accent);
      content: '';
    }

    .key.-before::before {
      border-top: 2px dashed var(--color-muted);
    }
  }
</style>
