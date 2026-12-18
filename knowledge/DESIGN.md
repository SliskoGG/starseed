# STARSEED · Design and player decisions

**Scope:** Peti ciklus browser demo. The campaign and ending sections contain spoilers. “Implemented” describes the local source. “Direction” synthesizes the design document and gameplay notes; “experiment” means a suggestion to test, not a commitment.

## Direction: what does command cost?

Mira hires Bogdan to investigate two ancient sites. Start with the practical question of getting there alive. Let the player discover why the mission matters through the things they choose to recover and the people they decide to help. The larger question is whether a person trained to obey orders can choose a different future for others.

The older treatment places the expedition on a dying Earth in 2087. It uses ancient engineering, inherited obedience and recurring civilizational collapse as speculative fiction. Treat myths, tablets and unusual architecture as clues characters may interpret differently, not scientific or historical claims. The older reset story and the playable fifth-cycle finale disagree about cycle numbering and agency. Do not splice the older predetermined ending into the demo or reveal the old man's identity in the opening. Keep him unnamed. Bogdan accepts solitude; his concern is what his life amounts to.

The intended audience includes tactical players who want to plan under pressure and readers who want to reconstruct a mystery. Those interests can compete. A player who spends fuel pursuing a record should learn something worth the risk even if they never unlock the final option.

## Implemented: one expedition

Choose a ship, initial equipment and difficulty. Cross four regions, taking one station at each fork and confronting a guardian at the exit. Resolve encounters, trade at the shipyard, talk to Mira and recover signals. Victories feed resources back into travel. The archive and profile outlast the expedition; the final choice evaluates this expedition.

### Exploration is a commitment

The map shuffles authored encounters within a region. It does not generate new mission scripts or a navigable planet. Inspecting a lit destination previews it. Confirming advances one column and closes the alternative, even if the player later withdraws from combat. The next flight to the guardian also costs fuel.

Three questions make a fork meaningful:

- **Can I get out?** One flight costs one fuel. At zero fuel, emergency travel costs ten hull and requires more than ten remaining. With ten or less the shipyard opens instead. This is a safety check, not a guarantee the player can afford repairs.
- **What am I giving up?** A record marked by an elongated diamond competes with the other station in its column. Missing it leaves the two standard endings available. A previous expedition's archive cannot fill the gap.
- **What can I do before committing?** The shipyard exchanges parts for supplies, repairs and equipment. A conversation can be deferred. Signal offers another way to provision the ship without advancing the route.

For example, at zero fuel and eleven hull, a reserve flight leaves one hull. Restoring Signal first earns two fuel and four parts before caps. Now the same destination costs one fuel and leaves the hull intact. That difference should be apparent before confirmation, not only in the results log.

### Economy and relationships

Hull is both survival and emergency range. Parts compete between short-term repairs and lasting improvements. Fuel caps at 12; crew at 6; morale and trust at 5; attack, armor and reactor at 3 each. Ship selection sets initial capacities and combat stats. Istraživač starts with six parts and one extra fuel; Kapetan starts with four parts. Both begin at morale three and trust zero.

Crew accelerates energy recovery; morale increases damage. This makes a personnel decision relevant at the next fight. Faction relations can add supplies and affect the ending text. Trust is separate from faction reputation. Once per region, answering Mira records the exchange and applies the chosen effects. Deferring does not spend it. Signal consumes the regional attempt on success or failure, but not on abort.

Ordinary victory grants six parts, one fuel, five hull and one morale before caps and bonuses. Guardian victory grants four parts, three fuel, twenty hull and one morale. The first ship adds eight hull to either repair. This makes combat a potential source of range, but a costly win can still leave the ship worse off. Judge a fight by net hull after repairs, not just the victory screen.

### Tactical combat

Battle starts paused. Spend energy placing units by selecting a unit and a cell or dragging directly. Resume to let units move and fight automatically. Destroy the opposing mothership while protecting your own. Pause to revise deployment; double speed shortens periods where no new order is needed.

Izviđač beats Levitator, Levitator beats Oklopnik, and Oklopnik beats Izviđač. Impuls targets a group, Štit protects the player's side and Perun hits enemy units across the field. Perun normally becomes available in region two; the third ship gets it earlier.

The four guardian lessons differ: protect energy or strike the transmitter; counter immobilization during the countdown; switch away from the unit being frozen; and defeat copies or strike the mirrors. The simulator lets players rehearse these without staking an expedition. A useful test of a warning is whether a player can name a counter before the effect resolves.

### Failure and finale

Istraživač offers a restored-hull retry or ending the run. Kapetan ends the expedition on defeat. Persistent discoveries and unlocks give a failed run value without carrying its supplies into the next one.

At the finale the player can initiate the sixth cycle or shut down the ring. Seeding life among the stars requires all four records in the same run **and** trust of at least three. Knowledge alone and closeness alone are insufficient. Present this as another decision, not an automatic replacement for either standard ending.

## Direction beyond the demo

The GDD proposes Earth regions subdivided into sectors and missions. The gameplay notes also pitch a procedural universe, six chapters and over 300 events. Those are competing scope references, not playable counts. A grounded route through distinct cultures and ruins supports the opening; a galaxy map would require explaining how and when the journey leaves Earth.

Other proposals include individually skilled crew with experience, research, fleet logistics, ammunition, subsystem targeting and ground combat. The current crew count, equipment and deployment grid do not establish those systems. Before adding a resource, identify a choice it changes that fuel, parts or hull cannot already express. Before adding ground battles, decide whether the player commands the expedition or directly controls a squad.

### Experiment: one sector with a remembered consequence

1. At a fork, show a failing settlement relay and a sealed altar. Explain the opportunity cost and leave the contents uncertain.
2. At the relay, offer a repair for parts or salvage for the ship. At the altar, recover a fragment that casts doubt on the mission briefing. Keep mandatory navigation information available on either path.
3. On deck, let Mira ask how Bogdan decides who gets help. Refer to the actual action, including salvage. Give him a concrete answer and the option to postpone. Avoid making every sympathetic line a free trust increase.
4. At the exit, play a short transmission reflecting the relay's fate or let the fragment change how the guardian warning is read. Keep the exit reachable on every branch.

This tests the notes' proposal for philosophical scenes between missions without building a new crew simulation. Record the choice explicitly: shuffled encounter position alone cannot identify what happened.

## Playtest questions

- Ask a first-time player to inspect both destinations. Before they depart, ask which station becomes unavailable and what the flight costs. Record prediction and actual result separately.
- Follow one player pursuing records and another prioritizing survival. Note skipped records, fuel emergencies, unused deck actions and whether the shipyard offered an affordable recovery. Distinguish a deliberate sacrifice from a missed icon.
- After a guardian loss, ask what happened and what the player would change. Separate unreadable warnings from insufficient energy or an ineffective counter.
- Before the finale, ask what Mira remembers and why the third option is available or locked. If players only remember a meter, revise the conversation before increasing its rewards.
- Repeat with a different layout and on a narrow touch screen. Check that changed pairings create different decisions without breaking the order in which the mystery makes sense.
