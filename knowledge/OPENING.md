# Opening production guide

[Knowledge index](CONTEXT.md) · English review cut, separate from the shipped browser entry point.

## What the scene must earn

By the time the aircraft comes into view, the audience should know why Bogdan would fly, why Mira chose him, what they need to collect and why the guide is unsettling. They should not know the guide's identity or the real purpose of the artifacts.

1. **Orders cease.** Start at altitude. Descend from the ruined command structure to ordinary freight work. The basement seen from the air is Bogdan's entire explanation of what happened to command.
2. **A competent life.** The engine runs clean. He lets it run for pleasure despite the cost. Give the coffee and engine time on screen. His private question is whether he wants more of the time he can buy. No stranger with boots, absent companion, second bowl or plea for rescue.
3. **Threat.** Footsteps interrupt thought. Cut from recognition to the gun, back to his eyes, then the challenge and knock. This reflex is the exception to his measured voice. Keep the music under the footsteps.
4. **Negotiation.** Mira names herself. The guide notices the engine. Mira explains the checkpoints, route, artifacts, evidence from her well and payment. Bogdan tests the return range. The third drum, not a sudden conversion to belief, closes the deal.
5. **Departure.** Return to the coffee, now cold. He gives Mira a job on the radio. End on the three moving toward the aircraft. Do not show an artifact already in their possession; use a drawing for the briefing.

## Local artifact map

These paths are relative to the author's STARSEED production folder. Check availability before editing; a game-only checkout is not a broken cinematic build.

- `preview-opening.html`: standalone review player. Opens directly in a browser. Uses the demo cover and fonts under `Starseed/Projekat/`, plus `opening-panels/title.svg`. No transport bar.
- `build-opening.cjs`: authored script, synthetic voice generation, effects placement, music loop and timestamps. From the production root run `node build-opening.cjs` on Windows with Node, PowerShell, System.Speech (David and Zira), and FFmpeg on PATH. Back up approved outputs before regeneration. The temporary voices explain cadence; they are not final casting.
- `audio/recut.mp3`: legacy source for the timed interruption, including the spoken challenge. Changing the challenge requires changing that source and its caption. The music input is `cintermon-dark-ambient-background-628673.mp3`. Confirm distribution rights before publishing audio.
- Generated pair: `audio/voss.mp3` and `opening-panels/voss.js`. Rebuild and review together. Each cue supplies seconds, asset key, speaker and line. Empty speaker indicates thought or effects. `alarm*` maps directly to a JPG; other keys use `panel_`. Do not edit just the generated subtitles.

## Visual grammar and acceptance

Cool, distant ruins give way to warm directional light, worn metal and amber dust. Keep faces consistent across reverses. A character's hands or a tool can carry a line better than another talking head. Save the widest hangar composition for departure.

Generate one full-bleed frame per shot. Never infer pixel dimensions from a chat thumbnail. For legacy sheets, read the stored dimensions, inspect actual gutters and check all four edges at native scale. A successful decode does not prove the frame is correct. Check for duplicated people, intruding strips, contradictory props and accidental text.

- Start from both **Begin story** and **The visitors**. Test click, left/right, Space, Escape, replay and reaching the end without input. Verify a paused step shows the target immediately.
- On touch screens, tap once for one shot. Swipe right to revisit, left to advance, up to toggle playback and down to return to the menu. Test that releasing a swipe does not also advance a shot.
- Review a contact sheet of every cue and inspect the meeting at full size. Check portrait, widescreen and reduced motion. No previous panel should remain behind a narrower frame.
- Listen without watching. Can you distinguish thought, challenge and negotiation? Check the music loop, footfalls, knock, first syllables after seeks and final decay. Flag artificial delivery separately from script problems.
- Before game integration, decide skip/continue behavior, asset packaging, localization and audio licensing. Do not put the review menu inside the game.
