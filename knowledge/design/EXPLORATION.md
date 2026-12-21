# STARSEED | Exploration systems

Exploration asks the commander to choose which part of Earth to investigate, what to risk there and whose interpretation to trust. Before departure the player should know the price and the opportunity being surrendered. What lies behind a signal can remain uncertain.

## World structure

The Earth map establishes geography and the expedition objective. The journey crosses sectors in story order, Egypt first; "region" in this document means the same thing. A sector presents reachable destinations, called stops; a stop resolves into an authored mission or encounter. The bridge connects these scales without requiring the player to walk between controls.

Giza precedes Aswan, 800 kilometers south. The journey south connects two discoveries: a copper disc and a stone that fit together. Preserve that sequence across every route. The first visit must establish a question the second can answer even if the player skips every optional investigation.

Use fixed landmarks for story continuity and variable approaches for replay. A settlement, distress signal, wreck or patrol can compete for the same stop. A guardian controls regional passage. A region should be recognizable through its terrain, inhabitants, hazards and available supplies before its name appears.

## Route selection and commitment

1. **Orient.** Highlight the current position, next objective, reachable destinations and regional exit. Keep visited, closed and undiscovered locations visually distinct.
2. **Inspect.** Selecting a destination opens a preview without advancing time or spending fuel. Show the observable cue, likely activity, known danger, record marker if applicable, travel cost and remaining reserves. Distinguish guaranteed supplies from possible salvage.
3. **Prepare.** Return to the bridge to trade, repair, review evidence, speak with Mira or attempt regional signal recovery. Refresh the forecast after each change.
4. **Commit.** Name the destination and the alternative that will close. Confirm once, pay once and advance one step. Withdrawal from a subsequent fight does not restore the fork.
5. **Resolve.** Present the approach, decision and consequence. Return to the map with the route updated and the next objective visible. The flight to a guardian also costs fuel.

### Travel accounting

The current baseline charges one fuel per flight. With no fuel, emergency travel costs ten hull and requires more than ten hull remaining before departure. At ten or below, direct the player to the shipyard. Opening the shipyard is not a recovery if nothing is affordable.

For example, at zero fuel and eleven hull, an emergency flight leaves one hull. Successful signal recovery grants two fuel and four parts before capacity limits. Flying afterward leaves one fuel and eleven hull. Show both consequences before the player accepts emergency travel.

Signal recovery allows one resolved attempt per region. Success and failure consume it; cancellation does not. Deferring Mira’s regional conversation likewise leaves it available. Neither action advances the route.

**Proposed stranded-state handling:** if no flight, purchase or remaining bridge action can restore range, explain why and offer an explicit expedition conclusion. Never leave the player cycling between an empty shop and an unusable map.

The first sector's stops, fuel figures and fail-safes are specified in the [Egypt treatment](../story/CAMPAIGN_TREATMENT_EGYPT.md).

## Building a region

The current approach varies the placement of authored encounters. The following generation rules are proposed for the wider campaign:

1. Place the entry, mandatory discoveries and exit in story order. Reserve any prerequisite before placing an event that reads it.
2. Draw compatible encounters by terrain, faction presence, story stage and prior outcome. Exclude mutually contradictory states and repeated unique discoveries.
3. Pair alternatives with different purposes. A reliable fuel stop against an uncertain record is a strategic choice. Two identical salvage offers with different illustrations rarely are.
4. Check that a legal route reaches the exit from the expected starting reserves, including the final flight. Do not count a random victory bonus as guaranteed income. Player decisions may still exhaust the available margin.
5. Validate the evidence route separately. If two records required for the story's critical path occupy mutually exclusive destinations, reject the layout. Keep Reset and Refusal viable without any optional record. Optional records that deepen the challenge to the guide may sit on rival stops by design; see replay in [game design](DESIGN.md).
6. Preserve the generated layout through save and resume. A new expedition can change the pairings without moving a landmark out of sequence.

## Mission design

Begin with something the commander can observe: a dry spillway under a working pump, recent tracks around a sealed entrance or a transmission with no reply. Give the crew distinct reasons to disagree. Bogdan reads exposure and escape routes; Mira reads cultural context; the guide may recognize a pattern without explaining how.

- **Investigation:** inspect a detail, compare accounts and decide whether a closer reading merits exposure. Return an observation the player can use later.
- **Salvage:** identify the recoverable material and who else depends on it. Report actual gains after caps.
- **Diplomacy:** identify the speaker, request and competing obligation. Show the promised exchange; leave future loyalty uncertain.
- **Infiltration:** signal detection risk and the consequence of discovery. A failed approach can lead to negotiation, withdrawal or combat where the situation supports it.
- **Hostile contact:** communicate the threat before handing control to tactical combat. Return the battle result to the originating encounter so that victory does not automatically imply a successful rescue.

Ground exploration can use an illustrated close view and contextual actions. A mission needs an explicit way to leave, including when the player cannot afford its preferred solution. A mandatory site must supply its essential discovery through a viable fallback; optional detail can be lost.

**Proposed specialist checks:** preview the assigned crew member, the alternative opened and the risk avoided. A hazard specialist might permit entry through a contaminated shaft while another party uses a longer exposed approach. Never recruit a specialist solely to unlock the only path forward.

## Evidence and continuity

Separate three kinds of information:

- **Objective knowledge** tells the player what must happen next. Repeat it on the bridge after interruptions.
- **Expedition evidence** records what this party recovered. Mark record-bearing destinations distinctly and warn when a route closes one. An optional record may contradict the guide or identify a settlement to warn. Never gate the core revelation on collecting every clue.
- **Archive knowledge** lets the player revisit earlier discoveries. Label prior recoveries so that a familiar entry cannot be mistaken for an item aboard this ship.

A useful consequence has an immediate result and a later witness. Show the parts spent, damage taken or evidence gained now. Later, let a changed radio response, an altered site or a conversation demonstrate who noticed. If the player skipped the event, use a neutral alternative rather than assuming a refusal.

## Worked example: Seventeen Seconds

The stop on the road south from Giza is specified in the [Egypt treatment](../story/CAMPAIGN_TREATMENT_EGYPT.md). It illustrates the rules above: it opens on an observable cue, pairs an uncertain record against dependable salvage, always offers a way to leave, and changes what the player recognizes at Aswan without deciding whether the instrument works.

## Resolution and validation

**Proposed save contract:** preserve route identity, closed alternatives, paid travel, active mission stage, selected outcome and pending callbacks. Resolve each cost and reward once. Resume after commitment at the destination, not at the previous fork. A retry restores the battle checkpoint without granting another arrival reward.

Validate a region with a cautious route, a record-seeking route and a depleted ship. Check the ten-to-eleven hull boundary, cancellation versus failed signal recovery, retreat after commitment, reload during a reward and arrival without optional evidence. Ask players to name the alternative they gave up and explain one later consequence. If they cannot, revisit the map preview or the callback before adjusting rewards.
