# STARSEED · Peti ciklus

## Start here

You are working on two related things: a playable browser expedition called *Peti ciklus* and a new English opening for the wider STARSEED story. They share a world but **do not yet share a script, cast list or build**. If asked to change one, do not silently migrate the other.

**The pitch.** A veteran freight pilot on a dying Earth agrees to transport two strangers to ancient sites. The player budgets the journey in fuel, hull and trust. The passengers know more about the cargo than the pilot does. As evidence accumulates, the real decision shifts from whether he can deliver it to whether he should.

### Read by task

- **Plan a feature or tune combat:** [Design and player decisions](DESIGN.md). Check the implemented rules before borrowing a mechanic from the longer treatment.
- **Build a route, ruin or discovery:** [Exploration brief](EXPLORATION.md). Includes an example encounter, its consequences and what to test.
- **Write a chapter or ending:** [Story and reveal gates](STORY.md). Spoilers. Check which facts the player, pilot and passengers know at that point.
- **Write dialogue or direct a performance:** [Character bible](CHARACTERS.md). Spoilers. Use character knowledge and motives, not exposition from the design notes.
- **Edit the game or reproduce a bug:** [Development](DEVELOPMENT.md). Includes runtime ownership, persistence and regression paths.
- **Edit or review the cinematic:** [Opening production guide](OPENING.md). Includes the separate local build, visual continuity, sound and review protocol.

### Which source wins?

1. Follow the latest explicit creative decision for the requested artifact. Record changes here and in the affected chapter. A rejected draft is not precedent.
2. For current game behavior, verify the checked-out scripts. The playable demo is the reference for saves, economy, combat and existing endings.
3. For campaign intent, use the story and character documents, synthesized from the full storyline and GDD. The current opening is the reference for the negotiation, not proof that its locations are playable.
4. Treat gameplay ideas and proposed examples as experiments. Do not turn them into promises or retroactively describe them as shipped.

### Decisions still needed before integration

- **Continuity:** decide how the two Egyptian stops lead into, or replace, the demo's four regions. Do not present two names for the first destination in the same run.
- **Player agency:** decide which parts of the original reset are inevitable and which the player can change. Preserve the demo's reachable choices until that is decided.
- **Economy:** the fuel drums and depot key motivate the contract. No conversion to inventory units has been approved. Avoid granting both a scripted reward and the existing start kit by accident.
- **Localization:** the English opening and the demo's existing language are separate deliverables. Choose subtitle, voice and fallback policy before wiring the opening into New Game. Continue should not replay recruitment.

## Design direction

STARSEED is a science-fiction game about exploration, tactical combat and managing scarce resources. The broader design calls for procedural variation and roguelite risk and reward. These are design goals, not a checklist of features already in the browser demo.

Give players reasons to weigh the cost of pressing on against what they might discover. Let them piece together connections between ancient myths and the world they explore. Leave room for questions before offering explanations.

## Opening and dialogue

Mira hires Bogdan to investigate two ancient sites.

Bogdan is stoic. He accepts solitude. What he questions is the quality of the life he leads, not whether he can bear being alone. Keep his observations concrete and his dialogue spare. Avoid the boots and bowls imagery.

The old man remains unnamed. Use a descriptive speaker label and never give him a name in dialogue.

## Browser demo

The repository root is the demo root. Serve the directory containing `index.html` over local HTTP and open `/` to preview it.

- `index.html` loads `world.js`, `sound.js`, `battle.js`, `signal.js` and `game.js` in that order. Preserve the order when testing script changes.
- `style.css`, `voyage.css` and `mobile.css` load in sequence. Check later stylesheets for overrides when a layout change appears only on some screens.
- `img/` and `fonts/` hold local assets. Keep their paths relative to the demo root.

A local preview shows the files in the directory being served. It can differ from GitHub’s `main` branch. To reproduce the published source, serve a clean checkout of the relevant commit. Refreshing a local preview does not publish changes, and a GitHub commit does not update a separate local copy.
