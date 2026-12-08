# 0020. Count part effects unless the data says they can't stack

- Status: Accepted
- Date: 2026-12-07
- Extends: [0009](0009-game-mechanics-model.md) (the **Stacking** row)

## Context

Situational effects in the planner are either on/off (a checkbox) or counted per trigger (a number). Under ADR 0009, an effect is counted only when the data shows that it re-arms: the requirement resets (`ResetOnCompletion`), it's a repeat event, or the part is on the curated stacking list. Every other effect was a checkbox, which amounts to assuming it can't stack.

The Speed Legends update added Slipstream parts worded as if they stack ("Every 10s of continuous Slipstreaming, slightly increases Speed"). Their data has no reset flag, so they showed as checkboxes. The data rarely says outright that an effect can't stack, so the old default made that assumption for most parts.

What the data does say explicitly:
- **Once-only rules** (`UseOnce`).
- **States**: requirements of the game's `Tracked*` types (`TrackedVehicleCondition`, `TrackedVehicleAirborne`, `TrackedRacePosition`, `TrackedVehicleDrafting`, `TrackedEnergyLevel`, `TrackedRamjetState`) and tracked effects. These hold an effect while a state lasts ("while Overcharged", "while airborne", "while in fourth place or lower"), so counting them has no meaning.

## Decision

- **Parts:** a situational effect is counted unless its rule is once-only, its requirement is a state (`Tracked*`), or the effect itself is tracked. Effects counted only by this default are flagged `unconfirmed`: the planner says they **may** stack and leaves it to the player to try in game. An untouched count is zero, as before.
- **Confirmed stacking** (ADR 0009's rule) is unchanged, and still reads "Stacks each time it triggers".
- **Traits, favours and abilities** keep ADR 0009's rule. This decision covers parts only.
- **Favourites:** a favourite's speed triggers each `unconfirmed` effect once, as it did when they were checkboxes, so saved favourites show the same speed.
- **Maths:** unchanged. A count applies the effect that many times, in both this engine and the legacy one. The parity tests compare the confirmed-stacking flag with the legacy flag, and the maths at several counts.

## Consequences

- 14 part lines became counts, among them Pressurizing, Spark Plugs, Critical Injectors, Heated Fuel and Repulsormod. 24 stay checkboxes, all of them "while…" states.
- A visitor can now enter counts the game may not honour. The "May stack" note says so.
- Once in-game tests settle whether a part stacks, a confirmed answer can be recorded in the datamine's stacking list or marked as not stacking.
