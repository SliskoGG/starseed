# STARSEED · Browser demo development

This guide describes the local multi-file demo. The GitHub `main` tree keeps the demo in `demo/`, with scripts in `js/`, styles in `css/` and media in `assets/`, which the local copy may not yet do; matching filenames do not prove identical contents. Paths below are relative to the directory containing `index.html`. In the local distribution that is `Starseed/Projekat`, while these notes live in the enclosing workspace's `knowledge/`.

## Preview the right artifact

From the demo root (`demo/` on GitHub) on Windows, run `py -m http.server 8000 --bind 127.0.0.1` and open `http://127.0.0.1:8000/`. Use `python` if the launcher is unavailable. Stop the server with Ctrl+C. No package installation or compilation is required for the multi-file version.

Confirm the network panel shows separate requests for `js/game.js` and `js/world.js`. The standalone HTML export and the opening preview are separate artifacts. Do not assume a dialogue edit in one appears in another. Record the artifact and revision when reporting problems.

Keep host and port stable when testing resume: browser storage belongs to an origin. A different port or switching between `localhost` and `127.0.0.1` can look like a lost save. Use a disposable browser profile for destructive tests, especially permanent defeat.

## Code map

`index.html` provides the screen containers and loads classic scripts in dependency order. Preserve `js/world.js` → `js/sound.js` → `js/battle.js` → `js/signal.js` → `js/game.js`. Moving a declaration into a module changes its visibility to later scripts.

- `js/world.js`: authored content and ship definitions. Start here for regional encounters and story text. Check consumers in `js/game.js` for behavior that depends on array position rather than a property.
- `js/sound.js`: audio implementation. `audioOn()` in `js/game.js` gates startup on preferences; `tuning()` applies music and effects levels. Test after a user gesture before diagnosing silence. Check music mode when leaving a battle or puzzle.
- `js/battle.js`: `window.startBattle(field, options, callback)` owns the live tactical field. `fight()` in `js/game.js` supplies campaign state and handles the outcome. `practice()` is the simulator entry point. Check both callers when changing a combat option.
- `js/signal.js`: `window.signalPuzzle` runs the scanner. A tile uses four direction bits; rotation wraps the high bit back to the low bit. Check reciprocal connections and side boundaries when changing path or hint logic. Fixed source and receiver are on opposite rails.
- `js/game.js`: campaign controller, persistence, menu, guide, equipment, rewards, screen rendering and input dispatch. Trace a button from its action string through `act()` and `navAction()` to the state change. `page()` renders a screen; `sheet()`, `hide()` and `closeOver()` handle overlays and return behavior.
- `css/style.css`, `css/voyage.css`, `css/mobile.css`: cascade in that order. Inspect the winning rule on the affected viewport. `verticalMap()` also changes layout in JavaScript; CSS alone does not determine route orientation.
- `assets/img/`, `assets/img/small/`, `assets/fonts/`: local resources. Check both full and thumbnail paths and preserve font licenses. `app.webmanifest` and `assets/icons/` describe installation metadata; their presence alone does not establish offline caching.

## Follow an expedition through the controller

1. `useSlot()` selects a run or opens the hangar. `newRun()` copies ship stats, applies difficulty supplies and sets the initial upgrade. `gen()` creates the region layout before `go('intro')`.
2. `go(stage)` sets the stage, resets the dialogue part, saves and renders. `render()` dispatches the saved stage. When adding a screen, define what reloading it means before wiring the button. Do not award items simply because a screen rendered.
3. `events()` constructs a view with the ship at zero, encounters indexed through `g.order`, then the guardian. `g.node` is a position in that view, not an authored encounter ID. `column(n)` uses `ceil(n / 2)`; `active(n)` permits the next column only. `gateIndex()` is `g.order.length + 1`.
4. `inspect()` previews; `fly()` validates stage and reachability, pays travel cost and updates step, node, route and stage **before** animation. Both the animated and immediate paths must reach the same encounter. Never charge travel again in an animation callback.
5. `encounterPage()` and `pick()` resolve authored options. `allowed()` checks costs and upgrade limits; `adjust()` applies bounded deltas. `outcome()` and `resultPage()` separate consequences from their display. Check the log and displayed change against the actual amount received near a cap.
6. `fight()` takes over the display for combat. Flight from battle returns surviving hull and a result; defeat enters `lost`; victory records history through `afterBattle()`, updates counters, grants loot and enters `debrief`. Guardian victories additionally update best-region progress. Check `reward()` and `takeReward()` before changing when equipment is granted.
7. `choice()` controls availability of the third ending. `finish()` independently checks the same condition and then clears the active expedition on completion. Keep both checks synchronized; profile lore is not a substitute for `g.lore`.

## Persistence and reproducibility

`read()` and `write()` use JSON under `starseed5.`. `run`, `run1` and `run2` store the three expeditions. The unnumbered key preserves the original first slot. `slot` selects the active one. `profile` contains shared statistics, unlock progress and discoveries; `settings` contains preferences. `save()` updates the selected run, slot, profile and settings in separate writes. Do not assume an atomic transaction or cross-tab coordination.

`restoreBase()` supplies missing fields such as `upgrades`, `scans`, `mira`, `history` and `seed`. Add defaults for new fields in both initialization and restoration as appropriate. Preserve legitimate zero and false values. A fallback on unreadable JSON does not validate a syntactically valid but obsolete object. A failed write can leave a playable session without durable progress; verify by reopening the same origin.

Randomness is only partly reproducible. `gen()` shuffles encounter indices with a fresh roll, generates jitter separately and assigns another seed. Battle receives `g.seed + g.node`; Signal receives `g.seed` and a one-based chapter. Recording only the battle seed cannot reconstruct the map. Capture region, order, route, node, seed, difficulty, ship, upgrades, hull, crew and morale for a balance report. Include the sequence and timing of orders for a combat issue.

## Change constraints

- **New encounter:** review the whole region's pairing. An odd encounter count places the gate in the same column as the last encounter. Check every layout can reach the intended record before the gate. Reordering authored arrays can change the meaning of saved indices; plan migration before shipping.
- **New ship:** update art, selection, unlock rules and guide. The first hull's extra repair and the third hull's early ability unlock are index checks in `fight()`, not consequences of their descriptions. Reordering ships also changes old saves.
- **New deck action:** follow `personal()` and `speak()` for deferral versus commitment. `runSignal()` distinguishes abort from a completed loss, destroys the puzzle and restores the campaign screen. Prevent double invocation and test closing or re-entering the action.
- **New region:** audit the four-record ending checks, chapter art, guardian hints, simulator, equipment ranks, journal, archive and dialogue. Increasing an array length alone is insufficient.
- **New narrative branch:** store a durable outcome, not a rendered sentence or map position. For proposed callbacks, define the fallback for an older save with no decision. Keep proposed ground combat, crew XP and procedural mission generation out of current-feature documentation.

## Manual regression plan

These are expected checks, not a report of passed tests. Use disposable runs and record actual results.

1. **Startup and isolation:** start in slot one, travel, reload, then start another ship in slot two. Switch back. Routes and supplies should differ independently; preferences and profile progress should follow the browser.
2. **Travel boundaries:** inspect and cancel without paying. Confirm once and verify the other node closes. Test zero fuel with eleven hull and then ten: the first leaves one hull, the second opens the dock without advancing. Repeat with motion disabled and reload during travel.
3. **Deck:** defer Mira, return, answer and reopen. Only the answer consumes the exchange. Abort Signal and retry; then finish a loss and check it cannot be repeated in that region. On a separate win verify four parts and two fuel subject to caps.
4. **Combat:** use the simulator to check all four guardian warnings, placement by tap and drag, Space pause and X speed. Compare campaign supplies before and after practice. In campaign, check withdrawal, ordinary victory, guardian victory and both defeat modes separately. Verify a reload of the debrief does not duplicate loot.
5. **Finale:** compare three records with high trust, four with trust two, and four with trust three. Only the last enables the third option. Complete a run and check its slot clears while another slot survives.
6. **Responsive and audio:** rotate on the map, open and dismiss a sheet, enter and leave Signal and battle. Verify connectivity lines still meet nodes, controls remain reachable, overlays release input, and music and effects respect settings.

For a defect, include expected versus actual behavior, smallest reproduction, browser and viewport, input method, motion setting, relevant run state and whether refresh changes the result. Use sanitized excerpts rather than exporting an entire browser profile.

## Version 2 (`game/`)

Version 2, in `game/`, is the official version: the top-level `index.html` forwards to it. It is a separate build; `demo/` stays as the version 1 prototype (tag `prototype-v1`). Open `game/index.html` directly in a browser; there is no build step. Save keys start with `starseed2.` and do not touch version 1 saves. The design it implements is [Sector 1](../design/SECTOR1.md).

Regression path: new expedition, skip film, begin, skip flight, the Entry Point, one stop on each route, turn back into the hunters, the Giza Gate, reload in the middle of a fight and on a story card.

The crossing is drawn live by `game/js/flight.js` over `assets/img/map.webp` (longitude 6–42, latitude 23–49, rendered from Natural Earth coastlines). The film has Pause and Skip only. Saves are stored under `starseed2.save.v3`.
