<script lang="ts" module>
  import type { Direction } from '~/lib/planner/layout.ts';

  export type BoardDirection = Direction;

  export interface BoardItem {
    id: string;
    label: string;
    /** A short aside under the label, e.g. "Campaign only". */
    note?: string;
  }

  export interface BoardColumn {
    label: string;
    items: readonly BoardItem[];
  }
</script>

<script lang="ts">
  import { tick } from 'svelte';

  interface Props {
    /** Accessible name of the whole board, e.g. "Panel layout". */
    label: string;
    columns: readonly BoardColumn[];
    /** A drop: the item goes into a column at an index, counted in that column as it was before the move. */
    onmove: (id: string, column: number, index: number) => void;
    /** A move button: one step up or down, or into the next column. */
    onnudge: (id: string, direction: BoardDirection) => void;
  }

  const { label, columns, onmove, onnudge }: Props = $props();
  let root: HTMLElement | undefined = $state();
  let dragging = $state<string | null>(null);
  let target = $state<{ column: number; index: number } | null>(null);
  let announcement = $state('');

  /** Where a drop at this height lands: before the first item whose middle is below the pointer. */
  function dropIndex(list: HTMLElement, y: number): number {
    const items = [...list.querySelectorAll<HTMLElement>(':scope > [data-id]')];
    const i = items.findIndex((el) => {
      const box = el.getBoundingClientRect();
      return y < box.top + box.height / 2;
    });
    return i === -1 ? items.length : i;
  }

  function where(id: string): string {
    const c = columns.findIndex((col) => col.items.some((x) => x.id === id));
    const col = columns[c];
    if (!col) return '';
    return `${col.label} column, ${String(col.items.findIndex((x) => x.id === id) + 1)} of ${String(col.items.length)}`;
  }

  async function announce(id: string, name: string): Promise<void> {
    await tick();
    announcement = `${name}: ${where(id)}.`;
  }

  async function nudge(item: BoardItem, direction: BoardDirection): Promise<void> {
    onnudge(item.id, direction);
    await tick();
    // a move to another column re-creates the item, so put focus back on it: the same button, or the first one still enabled
    const buttons = [...(root?.querySelectorAll<HTMLButtonElement>(`[data-id="${item.id}"] button`) ?? [])];
    (buttons.find((b) => b.dataset.direction === direction && !b.disabled) ?? buttons.find((b) => !b.disabled))?.focus();
    void announce(item.id, item.label);
  }

  function dragover(e: DragEvent, column: number): void {
    if (dragging === null) return;
    e.preventDefault();
    if (e.dataTransfer) e.dataTransfer.dropEffect = 'move';
    target = { column, index: dropIndex(e.currentTarget as HTMLElement, e.clientY) };
  }

  function drop(e: DragEvent, column: number): void {
    if (dragging === null) return;
    e.preventDefault();
    const id = dragging;
    const index = dropIndex(e.currentTarget as HTMLElement, e.clientY);
    const name = columns.flatMap((c) => c.items).find((x) => x.id === id)?.label ?? id;
    dragging = null;
    target = null;
    onmove(id, column, index);
    void announce(id, name);
  }

  function dragleave(e: DragEvent): void {
    const list = e.currentTarget as HTMLElement;
    if (!(e.relatedTarget instanceof Node && list.contains(e.relatedTarget))) target = null;
  }

  const ARROW: Record<BoardDirection, string> = { up: '↑', down: '↓', left: '←', right: '→' };
</script>

<div class="column-board" role="group" aria-label={label} bind:this={root}>
  {#each columns as col, c (col.label)}
    <section class="column" aria-label={`${col.label} column`}>
      <h3 class="heading">{col.label}</h3>
      <!-- the list is a drop target for mouse drags; the move buttons are the keyboard and touch route -->
      <ul
        class={['list', target?.column === c && target.index === col.items.length && '-drop-end']}
        ondragover={(e) => { dragover(e, c); }}
        ondragleave={dragleave}
        ondrop={(e) => { drop(e, c); }}
      >
        {#each col.items as item, i (item.id)}
          <li
            class={['item', dragging === item.id && '-dragging', target?.column === c && target.index === i && '-drop-before']}
            data-id={item.id}
            draggable="true"
            ondragstart={(e) => {
              dragging = item.id;
              if (e.dataTransfer) {
                e.dataTransfer.effectAllowed = 'move';
                e.dataTransfer.setData('text/plain', item.label);
              }
            }}
            ondragend={() => { dragging = null; target = null; }}
          >
            <span class="grip" aria-hidden="true"></span>
            <span class="text">
              <span class="name">{item.label}</span>
              {#if item.note}<span class="note">{item.note}</span>{/if}
            </span>
            <span class="moves">
              {#each ['up', 'down', 'left', 'right'] as const as d (d)}
                {@const blocked = (d === 'up' && i === 0) || (d === 'down' && i === col.items.length - 1) || (d === 'left' && c === 0) || (d === 'right' && c === columns.length - 1)}
                <button
                  type="button"
                  class="move"
                  data-direction={d}
                  aria-label={d === 'up' || d === 'down' ? `Move ${item.label} ${d}` : `Move ${item.label} to the ${columns[c + (d === 'left' ? -1 : 1)]?.label ?? ''} column`}
                  disabled={blocked}
                  onclick={() => { void nudge(item, d); }}>{ARROW[d]}</button
                >
              {/each}
            </span>
          </li>
        {/each}
        {#if col.items.length === 0}<li class="empty">Drop a panel here</li>{/if}
      </ul>
    </section>
  {/each}
  <p class="_visually-hidden" aria-live="polite">{announcement}</p>
</div>

<style lang="scss">
  // A board of columns whose items are dragged between them, or moved with the arrow buttons.
  .column-board {
    display: grid;
    grid-template-columns: repeat(auto-fit, minmax(140px, 1fr));
    gap: var(--space-3);
  }

  .column-board > .column {
    display: grid;
    grid-template-rows: auto 1fr;
    gap: var(--space-2);
    min-width: 0;

    .heading {
      margin: 0;
      color: var(--color-muted);
      font: italic 600 14px var(--font-label);
    }
  }

  .column > .list {
    display: grid;
    gap: var(--space-2);
    align-content: start;
    min-height: 96px;
    margin: 0;
    padding: var(--space-2);
    border: 1.5px dashed var(--color-line);
    border-radius: var(--radius-md);
    background: var(--color-sunk);
    list-style: none;

    &.-drop-end {
      border-color: var(--color-accent);
    }

    .item {
      position: relative;
      display: grid;
      grid-template-columns: auto minmax(0, 1fr);
      gap: var(--space-1) var(--space-2);
      align-items: center;
      padding: var(--space-2);
      border: 1px solid var(--color-line);
      border-radius: var(--radius-sm);
      background: var(--color-panel);
      cursor: grab;

      &.-dragging {
        opacity: 0.4;
      }

      // the drop line, drawn in the gap above the item so nothing shifts while dragging
      &.-drop-before::before {
        position: absolute;
        top: calc(-1 * var(--space-1) - 2px);
        right: 0;
        left: 0;
        height: 3px;
        border-radius: 2px;
        background: var(--color-accent);
        content: '';
      }
    }

    .empty {
      align-self: center;
      color: var(--color-muted);
      font: italic 500 13px var(--font-label);
      text-align: center;
    }
  }

  .item > .grip {
    width: 8px;
    height: 14px;
    background: radial-gradient(circle, var(--color-muted) 1.2px, transparent 1.4px) 0 0 / 4px 4px;
  }

  .item > .text {
    display: grid;

    .name {
      font: 600 14px/1.2 var(--font-body);
      overflow-wrap: anywhere;
    }

    .note {
      color: var(--color-muted);
      font: italic 500 12.5px var(--font-label);
    }
  }

  .item > .moves {
    display: flex;
    grid-column: 1 / -1;
    gap: 2px;
    justify-content: flex-end;

    .move {
      width: 26px;
      height: 24px;
      padding: 0;
      border: 1px solid var(--color-line);
      border-radius: var(--radius-sm);
      background: transparent;
      color: var(--color-fg);
      font: 600 13px/1 var(--font-body);
      cursor: pointer;

      &:hover:not(:disabled) {
        border-color: var(--color-fg);
      }

      &:focus-visible {
        outline: 2px solid var(--color-accent);
        outline-offset: 1px;
      }

      &:disabled {
        opacity: 0.35;
        cursor: default;
      }
    }
  }
</style>
