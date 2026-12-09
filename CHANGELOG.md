# Changelog

What changed on the [Galactic Racer Planner](https://galactic-racer-planner.vercel.app), newest first.

The format follows [Keep a Changelog](https://keepachangelog.com/en/1.1.0/), and versions follow [semantic versioning adapted to this site](docs/adr/0018-versioning-and-changelog.md):
- **major** when an old build link or saved build stops working
- **minor** for new features and new game content
- **patch** for fixes and corrections

## [2.3.0] - 2026-12-09

### Added

- Planner: **Arrange panels** in the toolbar lets you drag any panel into any of the three columns, or move it with its arrow buttons. Your layout is kept in this browser, and "Reset to default" puts it back. ([#36](https://github.com/fafshari/galactic-racer-web/pull/36))

## [2.2.1] - 2026-12-09

### Fixed

- Planner: **Bounce Back** (Tenacious) now stacks each time you reset from a Crash, +3 Power per trigger, as tested in game. Set how many times it triggered instead of switching it on. Favourites leave it at zero, as with other stacking effects. ([#35](https://github.com/fafshari/galactic-racer-web/pull/35))

## [2.2.0] - 2026-12-09

### Added

- Planner: a **Slipstream** tile in the build readout shows how much top speed slipstreaming adds, including Improved Drafting and counted Pressurizing Inlets stacks, and your top speed while slipstreaming. ([#34](https://github.com/fafshari/galactic-racer-web/pull/34))
- Planner: hover, tap or use the arrow keys along any curve chart in **What changes** to read it at that point in a short sentence, such as "At 150 km/h, turn radius is 42 m with this build (was 48 m)." ([#34](https://github.com/fafshari/galactic-racer-web/pull/34))

### Changed

- Planner: the readout's boost tiles sit in two rows, Afterburner and Ramjet above Surge and Slipstream, and the Surge tile also shows your top speed while Surging. ([#34](https://github.com/fafshari/galactic-racer-web/pull/34))

## [2.1.1] - 2026-12-07

### Changed

- Planner: a part's situational effect is now a count you set, such as the Pressurizing parts, Spark Plugs or Repulsormod, unless it only applies while something lasts ("while Overcharged"). Effects not known to stack are marked **May stack**. ([#33](https://github.com/fafshari/galactic-racer-web/pull/33))

## [2.1.0] - 2026-12-07

### Changed

- Planner: the **Add a part** drawer stays open after each part, so you can add several in a row, and it shows how many part slots are used. ([#32](https://github.com/fafshari/galactic-racer-web/pull/32))
- Planner: parts already in your build show green with **✓ In build** in the part picker. ([#32](https://github.com/fafshari/galactic-racer-web/pull/32))

## [2.0.0] - 2026-12-07

### Added

- Game data from the **Speed Legends** update (game build Auto-399168), read with game mappings built fresh for this update. ([#31](https://github.com/fafshari/galactic-racer-web/pull/31))
- 18 new parts, 40 rarities in all, for Multiplayer Tour and Campaign: the Slipstream parts (Pressurizing, Aerodynamic and more), the Pursuit parts, the Afterburner Cyclers, Overcharged Injectors and Surge Coupler. ([#31](https://github.com/fafshari/galactic-racer-web/pull/31))
- Arcade: a **Speed Legends** tab with the two new Podracer events and the M-68, M-336 Carmine, M-337 Warrior and M-338 Tempest time trials. ([#31](https://github.com/fafshari/galactic-racer-web/pull/31))
- New traits: Trapper now starts with Concussion Mine and Status Scrubber, and Tech Expert gains Adaptive Systems. ([#31](https://github.com/fafshari/galactic-racer-web/pull/31))

### Changed

- Bounce Back (Tenacious, Multiplayer Tour) increases Speed after a Crash reset instead of granting Surging. ([#31](https://github.com/fafshari/galactic-racer-web/pull/31))
- Keep Your Cool works from fourth place or lower in Multiplayer Tour and sixth or lower in Campaign (was ninth). ([#31](https://github.com/fafshari/galactic-racer-web/pull/31))
- Power to Thrusters lasts 15s (was 10s), and Combat Adrenaline also triggers when you cause a System Malfunction. ([#31](https://github.com/fafshari/galactic-racer-web/pull/31))
- Feel, Don't Think's top-speed build-up runs on a 10s timer (was 5s). ([#31](https://github.com/fafshari/galactic-racer-web/pull/31))
- The Broker's "exceptionally high speeds" contract pays 45 credits per second (was 65). ([#31](https://github.com/fafshari/galactic-racer-web/pull/31))
- System Malfunction length effects (Underhanded Upperhand, System Degausser, Accelerated Recovery) now multiply the timer, as the game does. ([#31](https://github.com/fafshari/galactic-racer-web/pull/31))
- Clandestine Aid's bonus credits are starting credits. ([#31](https://github.com/fafshari/galactic-racer-web/pull/31))

## [1.2.1] - 2026-11-13

### Fixed
- Ramjet's top-speed bonus is 75 mph (121 km/h), not 80, so Ramjet top speeds read about 8 km/h lower. ([#30](https://github.com/fafshari/galactic-racer-web/pull/30))
- Situational speed gains like Repulsormod now raise Power past 60, as they do in game, instead of stopping there. ([#30](https://github.com/fafshari/galactic-racer-web/pull/30))

## [1.2.0] - 2026-11-11

### Added

- Tour simulator: a bet on who wins the final race, paying Multiplayer Tour EXP shared among everyone who backs the same racer. ([#29](https://github.com/fafshari/galactic-racer-web/pull/29))
- Tour simulator: Tour EXP, from race finishes, won risk bets, the final race bet and a top-three tour finish, with a breakdown at the end. ([#29](https://github.com/fafshari/galactic-racer-web/pull/29))

### Changed

- Tour simulator: the final race decides the tour. It has no contract before it and no rewards or shop after it, and its winner wins the tour. ([#29](https://github.com/fafshari/galactic-racer-web/pull/29))

## [1.1.3] - 2026-11-11

### Fixed

- Tour simulator: a bought Upgrade Pack raises a stat by 1. It used to add the race-reward upgrade size you set under "Assumptions". ([#28](https://github.com/fafshari/galactic-racer-web/pull/28))

## [1.1.2] - 2026-11-11

### Fixed

- Tour simulator: the backer you pick at the first race now stays with you for the whole tour, offering three of its own contracts at every later race, as in the game. ([#27](https://github.com/fafshari/galactic-racer-web/pull/27))

## [1.1.1] - 2026-11-02

### Fixed

- Importing a screenshot reads your abilities again when your racer style has fewer than four traits, and now reads the crash ability too. ([#26](https://github.com/fafshari/galactic-racer-web/pull/26))
- Importing a screenshot reads the top speed reliably, instead of sometimes dropping a digit. ([#26](https://github.com/fafshari/galactic-racer-web/pull/26))
- Arcade cards in a row have headers of the same height, so medal times and names line up. ([#26](https://github.com/fafshari/galactic-racer-web/pull/26))

## [1.1.0] - 2026-11-02

### Added

- An **Arcade** page: every Arcade event's pre-made vehicle, row by row as in the game, with planet, track, gold, silver and bronze times, what unlocks it, and the vehicle's levels, speeds, parts and abilities. Each one opens in the planner. ([#25](https://github.com/fafshari/galactic-racer-web/pull/25))
- "No racer style" in the planner's style picker, for copying Arcade vehicles, which have none. Clearing the style drops its starting abilities and keeps your levels, parts and other abilities. Builds without a style save, share as links and go in favourites like any other. ([#25](https://github.com/fafshari/galactic-racer-web/pull/25))

## [1.0.1] - 2026-11-02

### Added

- This "What's new" page, and the site's version in the footer. ([#24](https://github.com/fafshari/galactic-racer-web/pull/24))

### Fixed

- "What changes" colours a change green when it's an improvement and red when it's worse, instead of by whether the number went up. Lower-is-better values, such as acceleration lost while knifing, no longer show as penalties. ([#22](https://github.com/fafshari/galactic-racer-web/pull/22))
- Changes to a value whose base is unknown read "73% less than default" or "20% more than default", instead of a percentage that looked like the result. ([#22](https://github.com/fafshari/galactic-racer-web/pull/22))
- Corrected labels and tips for Resilience's "hits to become Vulnerable", drift sideways speed and knifing steering rate. ([#22](https://github.com/fafshari/galactic-racer-web/pull/22))

## [1.0.0] - 2026-11-02

First versioned release: the site rebuilt on Astro and Svelte and moved to Vercel, replacing the original GitHub Pages planner.

### Build planner

- A build overview modelled on the game's build screen: vehicle stats with pips and top speed, racer style and its traits, four ability slots plus the crash-ability slot, installed parts and, in Campaign, favours.
- Multiplayer Tour and Campaign modes.
- Slide-over pickers for vehicles, styles, abilities and parts, with search and rarity choice. On phones they open as a full-screen sheet.
- One rarity per part family, as in the game.
- "What changes" readout: every tuned value before and after, top speed in km/h for Afterburner and Ramjet, ability speed boosts and reload times, and before/after charts for curves such as grip.
- Situational effects (abilities, traits, Blasts) that can be switched on or given a trigger count, with the game's own descriptions.
- Advanced upgrade effects shown for every vehicle, with tips explaining grip curves. ([#21](https://github.com/fafshari/galactic-racer-web/pull/21))
- Tips on vehicle traits, keywords and the readout's numbers.
- Import a build from a screenshot of the game's Build screen: paste, drop or pick an image, review what was recognised, then use it. Recognition runs in your browser.
- Favourites: save builds by name and reopen them, with their icons and best boost speed.
- Collapsible panels, remembered between visits.

### Build links

- Builds are shared as `#gr2-…` links. Links made with the original planner keep loading the same build.
- The last build is restored when you come back.

### Tour simulator

- Plays a Multiplayer Tour: races, standings, the shop's offers and a run log, with the same seed always replaying the same run.
- Offers are rated "Best fit" and "Good fit" for your build. Owned part families only offer higher rarities, which replace the part in its slot.
- Open the tour's current build in the planner.
- The run is saved in your browser.

### Site

- Light, dark and automatic colour themes.
- Link previews for Discord and other chat apps.
- Game data and icons datamined from the game files, with the fan-made, not-affiliated notice on every page.
- Open source under the MIT license.

[2.3.0]: https://github.com/fafshari/galactic-racer-web/compare/v2.2.1...v2.3.0
[2.2.1]: https://github.com/fafshari/galactic-racer-web/compare/v2.2.0...v2.2.1
[2.2.0]: https://github.com/fafshari/galactic-racer-web/compare/v2.1.1...v2.2.0
[2.1.1]: https://github.com/fafshari/galactic-racer-web/compare/v2.1.0...v2.1.1
[2.1.0]: https://github.com/fafshari/galactic-racer-web/compare/v2.0.0...v2.1.0
[2.0.0]: https://github.com/fafshari/galactic-racer-web/compare/v1.2.1...v2.0.0
[1.2.1]: https://github.com/fafshari/galactic-racer-web/compare/v1.2.0...v1.2.1
[1.2.0]: https://github.com/fafshari/galactic-racer-web/compare/v1.1.3...v1.2.0
[1.1.3]: https://github.com/fafshari/galactic-racer-web/compare/v1.1.2...v1.1.3
[1.1.2]: https://github.com/fafshari/galactic-racer-web/compare/v1.1.1...v1.1.2
[1.1.1]: https://github.com/fafshari/galactic-racer-web/compare/v1.1.0...v1.1.1
[1.1.0]: https://github.com/fafshari/galactic-racer-web/compare/v1.0.1...v1.1.0
[1.0.1]: https://github.com/fafshari/galactic-racer-web/compare/v1.0.0...v1.0.1
[1.0.0]: https://github.com/fafshari/galactic-racer-web/releases/tag/v1.0.0
