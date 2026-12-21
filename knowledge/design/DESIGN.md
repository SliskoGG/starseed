# STARSEED | Game design document

STARSEED is a single-player narrative tactical roguelite about commanding an expedition across a dying Earth. Mira hires Bogdan, a veteran commander, to reach two ancient sites. Keeping the ship airborne is the immediate problem. Deciding what to do with the machinery they discover becomes the purpose of the journey.

## Audience and player promise

Strategy players should be able to explain a defeat and try a different plan. Roguelite players should find a familiar destination worth revisiting because the approach, crew and alternatives have changed. For science-fiction readers, the reward is reconstructing a history from physical evidence, contested accounts and conversations with people whose interests differ. Tactical pause gives all three audiences time to think.

Three principles govern the game:

- **Command has a cost.** The same parts can repair the hull or improve the ship. A diversion to secure evidence can mean passing up fuel.
- **Discovery changes decisions.** A record should change how the player understands an order, a threat or the final choice. Essential instructions never depend on optional reading.
- **People remember.** The player sees the consequences of command through crew performance, Mira’s responses and the communities that answer the radio.

## Influences and identity

The strongest mechanical reference is *Crying Suns*: a bridge connects branching routes, encounters, expeditions and real-time battles with pause. Deploying complementary units while protecting a command ship makes battle preparation matter. *FTL* informs the pressure of choosing a route with finite supplies. *Freelancer* informs the use of selectable locations rather than walking between services.

STARSEED grounds those decisions in recognizable terrestrial geography. A water channel seen from the air can become evidence inside a pyramid and a subject of disagreement aboard ship. The player commands the journey and takes a position on what the evidence means. Recovering everything does not grant Bogdan the right to decide for everyone else.

## Campaign structure

1. **The contract.** Establish scarcity through a practical flight decision. Travel to Giza first, then 800 kilometers south to Aswan. A copper disc and a stone recovered across the two sites fit together. The second site gives the player a reason to reconsider the first.
2. **The expedition.** Cross distinct regions of Earth. Settlements need help, competing groups want access to the sites, and guardians protect the route onward. Introduce the possibility of recurring collapse through evidence before asking the player to judge it. Mira and the unnamed guide need not agree.
3. **The decision.** When the crew learns the network's purpose, give them time to compare their evidence with what the guide claims. The [campaign](../story/STORY.md) defines three endings: Reset, Refusal and conditional Inaction. Refusal and Inaction still need their own treatments.

The campaign fixes the order of indispensable discoveries. Procedural variation changes the circumstances of reaching them. Ancient engineering and recurring cycles are speculative fiction; a character’s interpretation can be wrong.

## Play loops

- **Playthrough:** cross the sectors in story order → reach the decision → see one ending → review outcomes and discoveries → play again toward a different ending with new knowledge and unlocked options.
- **Sector (one run):** read the objective → compare routes → provision and speak with crew → commit to a destination → resolve a mission → reassess readiness → defeat the guardian and advance.
- **Mission:** observe → choose an approach → negotiate, investigate, salvage or fight → see the immediate cost and result → return to the bridge with a changed situation.
- **Battle:** pause → inspect threats → spend energy and issue orders → resume → read the result → adjust before the next threat resolves.

The bridge is the point of return. Give the player time to act on a discovery before demanding another irreversible choice. See [Exploration systems](EXPLORATION.md) for route generation, mission resolution and continuity.

## Tactical combat

### Ground missions — campaign design target

Command a small human squad on an isometric or top-down grid. The design reference is simplified X-COM: read cover, move people into position and resolve a specific objective quickly. Crying Suns informs the surrounding bridge and command interface, not the identity of the pieces on the ground.

**Timing is undecided.** The GDD describes both simplified turns and real-time orders with tactical pause. Compare the same extraction in both modes: one exposed crossing, one covered detour, a wounded teammate and a closing exit. Measure time to issue the first order, whether players understand incoming damage and whether they can recover from a mistake. Neither timing model is approved for ground combat yet.

### Ship battles — playable prototype

The player protects the command ship and destroys the opposing flagship. Battles open paused. Select a unit and a valid cell, or drag to deploy. Units move and engage automatically while time runs. Pause to inspect counters, available energy and incoming effects; accelerate uneventful exchanges.

Scouts counter levitating units, which counter armored units, which counter scouts. The best immediate counter may leave too little energy to answer the next wave. A concentrated strike punishes clustering, a shield buys time and a field-wide attack relieves pressure across multiple lanes. Show affected cells and valid targets before expenditure.

Guardians change the decision rather than simply increasing enemy health. A transmitter threatens energy reserves; an immobilization countdown demands early action; a freeze effect rewards switching unit types; mirrors force a choice between managing copies and attacking their source. Each warning needs a visible source, time to respond and feedback when interrupted. A simulator supports practice without risking a campaign.

**Proposed extension:** selectable enemy weapons and defenses could give precision attacks a role. Whether ship battles and ground encounters both ship as full tactical systems remains a scope decision.

## Resources and crew

Fuel buys movement. Hull absorbs combat damage and can substitute for fuel in an emergency. Parts pay for repairs, supplies and equipment. The shipyard shows the resulting balance before purchase. A victory can restore supplies without compensating for all damage taken; show net hull change alongside gross rewards.

Crew strength accelerates energy recovery. Morale improves damage. Losing people or exhausting them therefore changes what the commander can afford to do in the next battle. Trust measures Mira’s relationship with Bogdan, separately from morale and faction standing. A trusted commander can still be unpopular with a settlement.

Between missions, give Mira a specific action to question. Let Bogdan defend a costly rescue, explain a refusal or postpone the exchange. A philosophical question earns its place when the player has already acted on it. Faction responses can change supplies and closing accounts; make the responding group identifiable.

**Proposed roster system:** recruit individuals and assign specialists before departure. A scavenger improves recovery, an engineer interprets machinery, a medic limits injuries and a scout identifies patrols. Survival, logistics, marksmanship and hazard expertise broaden the pool. Show the contribution of each assignment and what is lost by leaving someone behind. Experience should reward participation without making a particular recruit mandatory.

## Progression, loss and replay

Within an expedition, ship selection establishes strengths, equipment changes available responses, and attack, armor and reactor improvements compete with immediate survival. New threats should make earlier tools useful in different combinations.

**Proposed technology progression:** award expedition experience for missions, discoveries and encounter resolution. At milestones offer two or three improvements to range or recovery. Choose one for this expedition; return unchosen options to the pool. Compare concrete effects such as extra tank capacity versus hull restored after a sector. Keep a chronological technology log. Avoid fractional travel discounts unless the map can show exactly when they save a flight.

### Failure: the sector is the run

A run is one attempt at a sector. Egypt is the first sector. Losing a run restarts that sector from its first stop with the optional stops reshuffled. The story, the sectors already cleared and everything the crew carried into the sector are kept. Nobody replays the opening because they lost at Aswan.

On the forgiving difficulty, defeat first offers a restored-hull battle retry. On the strict difficulty, defeat ends the run. Explain the policy at selection. The results screen should identify the final threat, losses, discoveries and unlocks.

### Replay: three endings, earned across playthroughs

The story is told once per playthrough. The reason to start another is to reach a different ending and to hear the guide's early remarks knowing what they mean.

- Reset and Refusal are always reachable, with the cost explained. Inaction depends on the stance Bogdan has taken.
- The strongest evidence for challenging the guide sits on stops that exclude each other, so one playthrough cannot gather it all. What the crew holds changes what Mira and Bogdan can say at the decision and how each ending plays out.
- The player's memory of where evidence lies may steer the next playthrough. The crew must still recover it first-hand.
- Ship configurations and recruitable specialists give a second playthrough a different way of solving familiar sectors.

The target is three meaningful playthroughs of a short campaign, not endless runs. **Open:** whether losing a run needs an in-story explanation, and which records gate which ending variant.

### What persists

Archive entries and profile unlocks persist across runs and playthroughs. Within a playthrough, cleared sectors, story progress and Trust persist across a lost run. Supplies spent inside the failed run, Trust and expedition evidence do not carry into a new playthrough.

The player does not need a perfect collection to understand or refuse the reset. Evidence can change how they challenge the guide. Trust affects what Mira volunteers and how the two reach an agreement; it cannot buy her consent. A previous playthrough's archive does not give the current crew firsthand knowledge.

## Interface and presentation

The commander interacts with bridge stations directly. Keep hull, fuel, parts, crew, morale and the current objective visible during planning. The map answers where to go; the shipyard answers what can be afforded; the crew view explains readiness and relationships; the archive separates recovered evidence from interpretation.

In battle, prioritize pause state, energy, unit matchups, ship integrity and imminent threats. Pair color with symbols and labels. Provide a selection alternative to dragging, readable text at narrow widths and visual equivalents for audio warnings.

Detailed pixel art contrasts worn machinery with precise instrument overlays. Reserve comic-style sequences for major reversals; use portraits and concise exchanges for routine decisions. Let engine noise, radio interference and the resonance of a chamber establish location. Silence before a reply can carry more weight than another explanatory line.
