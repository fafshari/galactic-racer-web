# 0021. The parts drawer stays open after a pick

- Status: Accepted
- Date: 2026-12-07
- Supersedes: one rule of [0012](0012-build-overview-ux.md) ("the drawer closes after every selection") for parts only

## Context

ADR 0012 closes the picker drawer after every selection, so each change shows up in the overview straight away. That suits a vehicle, a style or an ability slot, where one pick is the whole task. Parts are different: a build holds up to ten, and players usually add several at once. Reopening the drawer and searching again for each part makes that slow.

In the drawer, a part whose family is already in the build was a dimmed, disabled card with "In build" under it. That looked the same as a card that can't be added because the slots are full.

## Decision

- **The parts drawer stays open** after a part is added. Escape, the close button or a click outside close it, as before, and focus returns to "Add part". Every other picker (vehicle, style, ability, favour) still closes after a pick.
- **The drawer's count line shows the slots used** ("3 of 10 part slots used"). It's a polite live region, so each add is announced while the overview sits behind the modal.
- **An owned part's card is green:** a green border and tint (`--color-up`, the colour of an improvement) with "✓ In build" in the strip. It shows the rarity in the build unless another is chosen with its chips. It can't be added again.
- **Owned cards stay focusable** (`aria-disabled`, not `disabled`), so focus doesn't drop out of the drawer when the card just added turns owned. Cards blocked because the slots are full stay dimmed and `disabled`.

## Consequences

- Several parts can be added in one visit to the drawer. The overview updates behind it.
- A pick no longer returns focus to the overview by itself. Closing the drawer does that.
