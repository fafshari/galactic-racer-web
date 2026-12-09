import { describe, expect, it } from 'vitest';
import { DEFAULT_LAYOUT, isDefaultLayout, movePanel, nudgePanel, PANEL_IDS, restoreLayout, saveLayout, stackedOrder, visibleColumns, type Layout } from './layout.ts';

const allOnce = (layout: Layout): void => {
  expect(layout.flat().toSorted()).toEqual([...PANEL_IDS].sort());
};

describe('panel layout', () => {
  it('round-trips through storage', () => {
    const moved = movePanel(DEFAULT_LAYOUT, 'changes', 0, 0);
    expect(restoreLayout(JSON.parse(saveLayout(moved)))).toEqual(moved);
  });

  it('falls back to the default for anything unreadable', () => {
    for (const raw of [null, 'x', 3, {}, { columns: [[], []] }, { columns: 'abc' }]) expect(restoreLayout(raw)).toBe(DEFAULT_LAYOUT);
  });

  it('drops unknown and repeated ids, and puts missing panels back in their default column', () => {
    const layout = restoreLayout({ columns: [['changes', 'nope', 'changes'], ['vehicle'], 'junk'] });
    expect(layout[0]).toEqual(['changes', 'parts']);
    expect(layout[1]).toEqual(['vehicle', 'style', 'abilities', 'favours']);
    expect(layout[2]).toEqual(['readout', 'situational']);
    allOnce(layout);
  });

  it('moves a panel into another column at a drop index', () => {
    const layout = movePanel(DEFAULT_LAYOUT, 'abilities', 0, 1);
    expect(layout[0]).toEqual(['vehicle', 'abilities', 'parts']);
    expect(layout[1]).toEqual(['style', 'favours']);
    allOnce(layout);
  });

  it('counts a drop index in the column before the move, so dropping just below itself changes nothing', () => {
    expect(movePanel(DEFAULT_LAYOUT, 'style', 1, 1)).toEqual(DEFAULT_LAYOUT);
    expect(movePanel(DEFAULT_LAYOUT, 'style', 1, 0)).toEqual(DEFAULT_LAYOUT);
    expect(movePanel(DEFAULT_LAYOUT, 'style', 1, 2)[1]).toEqual(['abilities', 'style', 'favours']);
    expect(movePanel(DEFAULT_LAYOUT, 'style', 1, 99)[1]).toEqual(['abilities', 'favours', 'style']);
  });

  it('nudges a panel one step, and stays put at an edge', () => {
    expect(nudgePanel(DEFAULT_LAYOUT, 'abilities', 'up')[1]).toEqual(['abilities', 'style', 'favours']);
    expect(nudgePanel(DEFAULT_LAYOUT, 'abilities', 'down')[1]).toEqual(['style', 'favours', 'abilities']);
    expect(nudgePanel(DEFAULT_LAYOUT, 'style', 'up')).toBe(DEFAULT_LAYOUT);
    expect(nudgePanel(DEFAULT_LAYOUT, 'vehicle', 'left')).toBe(DEFAULT_LAYOUT);
    expect(nudgePanel(DEFAULT_LAYOUT, 'changes', 'right')).toBe(DEFAULT_LAYOUT);
    const right = nudgePanel(DEFAULT_LAYOUT, 'vehicle', 'right');
    expect(right[0]).toEqual(['parts']);
    expect(right[1]).toEqual(['style', 'abilities', 'favours', 'vehicle']);
  });

  it('shows Favours only in Campaign', () => {
    expect(visibleColumns(DEFAULT_LAYOUT, 'mp')[1]).toEqual(['style', 'abilities']);
    expect(visibleColumns(DEFAULT_LAYOUT, 'campaign')[1]).toEqual(['style', 'abilities', 'favours']);
  });

  it('stacks the default in the game order, and a custom layout row by row', () => {
    const order = (l: Layout): string[] => [...stackedOrder(l)].sort((a, b) => a[1] - b[1]).map(([id]) => id);
    expect(order(DEFAULT_LAYOUT)).toEqual(['vehicle', 'style', 'abilities', 'parts', 'favours']);
    const custom = movePanel(DEFAULT_LAYOUT, 'changes', 0, 1);
    expect(isDefaultLayout(custom)).toBe(false);
    expect(order(custom)).toEqual(['vehicle', 'style', 'changes', 'abilities', 'parts', 'favours']);
  });
});
