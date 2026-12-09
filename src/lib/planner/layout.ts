// Which column each planner panel sits in, and in what order (ADR 0022). A UI preference kept in the browser;
// builds, links and favourites never depend on it.

import type { GameMode } from '../data/types.ts';

export const LAYOUT_KEY = 'swgr-layout';

export const PANEL_IDS = ['vehicle', 'parts', 'style', 'abilities', 'favours', 'readout', 'situational', 'changes'] as const;
export type PanelId = (typeof PANEL_IDS)[number];

export const PANEL_NAMES = {
  vehicle: 'Vehicle stats',
  parts: 'Installed parts',
  style: 'Racer style',
  abilities: 'Abilities',
  favours: 'Favours',
  readout: 'Build readout',
  situational: 'Situational effects',
  changes: 'What changes',
} as const satisfies Record<PanelId, string>;

/** Panels shown only in some modes; the rest always show. */
const ONLY_IN: Partial<Record<PanelId, GameMode>> = { favours: 'campaign' };

export const COLUMN_NAMES = ['Left', 'Middle', 'Right'] as const;

/** Three columns: the overview's two stacks, then the readout column. */
export type Layout = readonly [readonly PanelId[], readonly PanelId[], readonly PanelId[]];
export type ColumnIndex = 0 | 1 | 2;
/** A move button's step: up or down in a column, or into the column left or right. */
export type Direction = 'up' | 'down' | 'left' | 'right';

export const DEFAULT_LAYOUT: Layout = [
  ['vehicle', 'parts'],
  ['style', 'abilities', 'favours'],
  ['readout', 'situational', 'changes'],
];

/** The overview panels in the game's build summary order. */
const GAME_ORDER: readonly PanelId[] = ['vehicle', 'style', 'abilities', 'parts', 'favours'];

const isPanelId =(x: unknown): x is PanelId => typeof x === 'string' && (PANEL_IDS as readonly string[]).includes(x);

/** The column a panel sits in by default. */
function defaultColumn(id: PanelId): ColumnIndex {
  return DEFAULT_LAYOUT.findIndex((c) => c.includes(id)) as ColumnIndex;
}

/**
 * Reads a saved layout. Unknown ids and repeats are dropped, and panels the save doesn't mention (say, one added
 * in a later version) go back to their default column. Anything unreadable gives the default layout.
 */
export function restoreLayout(raw: unknown): Layout {
  if (typeof raw !== 'object' || raw === null || !('columns' in raw) || !Array.isArray(raw.columns) || raw.columns.length !== 3) {
    return DEFAULT_LAYOUT;
  }
  const seen = new Set<PanelId>();
  const columns = (raw.columns as unknown[]).map((c) =>
    (Array.isArray(c) ? (c as unknown[]) : []).filter((x): x is PanelId => {
      if (!isPanelId(x) || seen.has(x)) return false;
      seen.add(x);
      return true;
    }),
  ) as [PanelId[], PanelId[], PanelId[]];
  for (const id of PANEL_IDS) if (!seen.has(id)) columns[defaultColumn(id)].push(id);
  return columns;
}

/** The layout as saved in the browser. */
export function saveLayout(layout: Layout): string {
  return JSON.stringify({ version: 1, columns: layout });
}

export function isDefaultLayout(layout: Layout): boolean {
  return saveLayout(layout) === saveLayout(DEFAULT_LAYOUT);
}

/** Where a panel is: its column and its place in that column. */
export function positionOf(layout: Layout, id: PanelId): { column: ColumnIndex; index: number } {
  const column = layout.findIndex((c) => c.includes(id)) as ColumnIndex;
  return { column, index: layout[column].indexOf(id) };
}

/**
 * Moves a panel into a column at an index (clamped), counted in the column as it is before the move,
 * the way a drop target reads it: dropping a panel just below itself leaves it where it was.
 */
export function movePanel(layout: Layout, id: PanelId, column: ColumnIndex, index: number): Layout {
  const from = positionOf(layout, id);
  let at = Math.max(0, Math.min(index, layout[column].length));
  if (from.column === column && from.index < at) at -= 1;
  const next = layout.map((c) => c.filter((x) => x !== id)) as [PanelId[], PanelId[], PanelId[]];
  next[column].splice(at, 0, id);
  return next;
}

/** One step for the keyboard buttons: up or down in its column, or to the end of the next column left or right. */
export function nudgePanel(layout: Layout, id: PanelId, direction: Direction): Layout {
  const { column, index } = positionOf(layout, id);
  switch (direction) {
    case 'up':
      return index === 0 ? layout : movePanel(layout, id, column, index - 1);
    case 'down':
      return index === layout[column].length - 1 ? layout : movePanel(layout, id, column, index + 2);
    case 'left':
      return column === 0 ? layout : movePanel(layout, id, (column - 1) as ColumnIndex, Infinity);
    case 'right':
      return column === 2 ? layout : movePanel(layout, id, (column + 1) as ColumnIndex, Infinity);
  }
}

/** The panels each column shows in a mode (Favours only in Campaign). */
export function visibleColumns(layout: Layout, mode: GameMode): Layout {
  return layout.map((c) => c.filter((id) => (ONLY_IN[id] ?? mode) === mode)) as unknown as Layout;
}

/**
 * Where each panel goes when the left and middle columns share one column on a narrower screen:
 * row by row, left before middle, so the top of both stays at the top. The default layout keeps the game's
 * order instead, with the long parts list after the abilities.
 */
export function stackedOrder(layout: Layout): Map<PanelId, number> {
  if (isDefaultLayout(layout)) return new Map(GAME_ORDER.map((id, i) => [id, i + 1]));
  const order = new Map<PanelId, number>();
  const [left, middle] = layout;
  for (let row = 0; row < Math.max(left.length, middle.length); row++) {
    for (const id of [left[row], middle[row]]) if (id !== undefined) order.set(id, order.size + 1);
  }
  return order;
}
