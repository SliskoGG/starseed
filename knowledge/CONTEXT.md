# STARSEED · Peti ciklus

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
