# 0022. Visitors arrange the planner's panels into columns

- Status: Accepted
- Date: 2026-12-09
- Amends: the fixed layout of [0012](0012-build-overview-ux.md) (overview in two stacks, readout in a column beside it)

## Context

ADR 0012 fixed the planner's layout: Vehicle stats and Installed parts on the left, Racer style, Abilities and Favours in the middle, and the readout's three panels in a sticky column on the right. Panels can already be collapsed. Players use the page differently, though: some live in "What changes" while they tune parts, others want the situational effects beside their abilities. A fixed layout suits only one of them.

## Decision

- **Three columns, any panel in any column.** "Arrange panels" in the toolbar opens a drawer with a board of the three columns (Left, Middle, Right). A panel is dragged to a new column or place, or moved with its arrow buttons (up, down, to the column left or right), which are the keyboard and touch route. Each move is announced. "Reset to default" restores ADR 0012's layout.
- **The layout is a browser preference**, saved under `swgr-layout` as `{ version: 1, columns }`, and removed again when it matches the default. It never touches build codes, saved builds or favourites. `restoreLayout` drops unknown or repeated ids and puts any panel the save doesn't mention back in its default column, so a panel added later still shows.
- **Rules live in `src/lib/planner/layout.ts`** (`movePanel`, `nudgePanel`, `visibleColumns`, `stackedOrder`); the board is a generic `ColumnBoard` component.
- **An empty column takes no room.** The right column keeps its sticky, scrolling behaviour whatever is in it.
- **Narrower screens stack the columns.** When the left and middle columns share one, their panels go row by row, left before middle; the default layout keeps the game's order (stats, style, abilities, parts, favours). On phones the right column follows them.
- Favours still shows only in Campaign; it keeps its place in the layout in every mode.

## Consequences

- Players can put the panels they use together, and the layout persists across visits in that browser.
- The planner renders its panels from the layout, so a new panel needs an id, a name and a default column in `layout.ts`.
