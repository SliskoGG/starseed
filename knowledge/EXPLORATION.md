# Exploration: authoring a consequential stop

[Knowledge index](CONTEXT.md) · [Implemented rules](DESIGN.md)

This is a design brief and worked proposal, not an inventory of implemented locations.

## From the cockpit to the ground

Give the pilot enough information to make a costly choice. From the air he can see distances, weather, power, traffic and damage. Mira can interpret a settlement's markings. The guide can recognize a structure that should be unfamiliar. Keep the explanation uncertain; do not hide the price of moving.

The demo expresses exploration through competing destinations and authored events. Start with that vocabulary. A close view of a ruin can be a second illustration and a decision, without requiring a walkable level. A free-roaming ground mode would need its own movement, return, accessibility and save design.

Every stop needs:

1. **A visible promise:** what makes this worth a diversion? Put one concrete cue on the approach, such as a turning wind pump in a dead valley.
2. **An opportunity cost:** state what can no longer be visited or what resource is committed. Reuse the travel cost; don't subtract it twice.
3. **A competing interpretation:** the crew disagree for reasons grounded in experience. Give the player evidence before asking for a judgment.
4. **A result now:** change available resources, the route, a relationship or the player's understanding. The consequence should be legible without reading an archive.
5. **A trace later:** reuse a call sign, altered image, radio response or piece of evidence. A new state flag is justified only if something reads it.

## Worked example: the silent pump

**Where:** proposed detour after accepting the contract, before entering the first pyramid. It does not determine the campaign's region order.

**Approach:** the pump turns but the overflow channel is dry. A short radio burst repeats every seventeen seconds. The other route offers known salvage. Preview the normal flight cost and make it clear that choosing the pump closes the salvage route.

**On site:** Bogdan notices a fresh splice in the cable. Mira recognizes a communal well marker. The old man asks them to listen during the pause. The ground answers with a second pulse.

- **Repair the relay.** Show a parts cost before confirmation; disable if unaffordable. The settlement receives a warning about the failing pump. A later radio call confirms the repair and reports the same rhythm at another site.
- **Record the echo.** Spend time in the open rather than parts. Telegraph the patrol risk first. Preserve the pattern as optional evidence, not a substitute for a required campaign record. A later instrument can reproduce the rhythm.
- **Leave the pump alone.** No additional charge or moral lecture. The player retains the visible clue but gets neither detailed evidence nor the call. This must remain possible with an empty hold.

**Why it belongs:** the player learns that Mira's water story can be tested. The guide's knowledge is useful without proving what he is. A survival choice and a discovery occupy the same scene.

## Implementation and playtest questions

- Prototype one authored event using the current route and encounter machinery. Decide whether the echo is transient, per-run or a permanent archive item before naming a field. Avoid adding an ending requirement as a side effect.
- Test low supplies, retreat, reload immediately before and after the decision, repeated visits in new runs, and a player who never sees the stop. Apply rewards once. Never require an optional clue to understand a mandatory objective.
- Ask a tester what they expected to lose, why they picked the destination and what they believe the pulse means. If they cannot explain the cost, revise the preview. If everyone knows the final twist, remove an explanation. If everyone picks salvage, make the pump's promise more concrete before increasing its reward.
