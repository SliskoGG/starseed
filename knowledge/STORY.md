# STARSEED — story continuity (full spoilers)

For writers and implementation agents. Never paste this summary into a briefing. For voices, motives and what each person knows, see [CHARACTERS.md](CHARACTERS.md).

## Choose continuity before writing

- **New opening:** `build-opening.cjs` and `knowledge/CONTEXT.md` govern the encounter, names and tone. Mira hires Bogdan. The old man stays unnamed, including after the nature of his work becomes clear.
- **Long campaign:** the full story supplies the hidden history; the game design document supplies the dramatic structure and intended payoff. These are plans, not claims about playable features.
- **Existing browser story:** `Starseed/Projekat/world.js` and `game.js` contain a different, playable fifth-cycle story. Preserve its dependencies when maintaining that version. Do not silently splice its explanation or ending into the new opening. See the comparison below.

**Player-safe premise:** In 2087 a former commander flying freight takes a job getting a researcher and her elderly guide through checkpoints to two Egyptian sites. Their evidence that the trip could help a dying settlement is a working well. Their evidence that he can get back is a fuel cache he hasn't seen.

**Author's premise:** A creator who once destroyed a civilization has decided civilization must be destroyed again to make freedom possible. He has arranged for two unusually independent people to meet, and needs them to cooperate before they know what they are doing. His willingness to die proves his commitment, not his right to decide for everyone.

## Opening ledger — preserve cause and effect

1. His last order was to hold. Three days later Bogdan could see headquarters' basement from twelve thousand feet. Let the image explain why he no longer takes orders. Do not invent a surviving command giving him this mission.
2. Medicine north, scrap back. Solitude suits him. Six weeks fixing the port engine buy a morning listening to it run over coffee. Fuel measures time; whether that time is worth buying is the private question. Today he wants to go somewhere **before** the visitors speak.
3. Mira needs a pilot past checkpoints. Her guide notices the left engine sounds better. Bogdan asks how long they've been watching. The remark works both as ordinary observation and as a warning that the encounter was prepared.
4. Giza first, then south to Dahshur. A copper disc under one pyramid and a stone under the other fit together. The lines don't explicitly assign each object to a site. Don't turn the order of nouns into a puzzle solution without checking the scene being built.
5. Asked what happens, the guide recalls forty days of rain. Mira can vouch for where he told her to dig: her whole settlement drinks from that well. Neither fact guarantees rain now. Don't equate that rain with the ancient Deluge.
6. She offers the depot key for inspection, two drums of fuel, a rifle and ammunition up front. Two drums buy the outbound trip. The return depends on a third under the windsock at the south airstrip. Distinguish promised stock from inventory actually collected.
7. The coffee is cold. Bogdan orders loading and puts Mira next to him on radio. This is acceptance. Cut to useful work, not a second recruitment conversation.

## Campaign reveal gates

Percentages describe dramatic weight, not level counts. Gate journal text, objective verbs, tooltips, voice captions, portrait labels, failure hints and optional records as carefully as dialogue. These are editorial gates, not existing save flags.

### Act I — The Calling (~10%)

**Contract → first site → evidence of a system.** Start with local stakes: toxic storms, exposed skies, barren ground, failed infrastructure and settlements dependent on trade. Teach travel cost, basic survival and combat through the escort. Payment answers why he goes; the well answers why she believes. Neither answers why these particular people were chosen.

At the first recovery, show an effect no ordinary relic could produce. By the act break the party has evidence that the pieces belong to a larger working installation. Mira already knows they fit; making that the surprise repeats the briefing. Hint that both leads withstand unusual pressure without diagnosing them. The guide can anticipate a result but should still look frail.

*Example, not a scripted event:* a local mechanism turns and a second, distant station answers. Journal: “We cut power here. The other pulse kept coming.” Avoid “First reset key installed.”

### Act II — The Journey (~70%)

**Early:** broaden from the two-site contract to linked pyramid installations across continents. Give the party evidence and a reason to extend the job before adding destinations. Vary settlement needs, rival claims on artifacts, dangerous weather, underground puzzles and the cost of repairs. Use the bridge, radio and aftermath to build trust. A resource decision should leave a witness or a consequence.

**Midpoint:** climate collapse and war are real, but the pattern of rebuilding hierarchy and destroying one another predates current institutions. Evidence now points to an inherited constraint. Let the two disagree about whether repetition proves inevitability. The guide's diagnosis is not an omniscient guarantee. Hold back the pair's selection, the guide's personal responsibility and the terminal function of the network.

**Late:** connect the workers, altered inheritance, earlier cities and pyramid infrastructure. Escalate the personal stakes alongside artifact pursuit. Connection gives each lead a future to lose. Optional discoveries can deepen the history; the essential evidence for an informed decision must be on the critical path.

**Second turn:** disclose that their guide is the surviving alien engineer, that obedience was designed, that their resistance is complementary, and that he arranged their meeting. The keys can restart the network for a catastrophic reset, not simply restore water. They are intended to survive and found a new population. Give them the stated continue/abandon decision with that knowledge. No detailed abandonment route is specified in the campaign outline. Reveal responsibility through actions and testimony without naming the old man.

### Act III — The Reset (~20%)

**Completion → control center → reversal → aftermath.** Before commitment, make the scale explicit: living people will die, not just empty cities. Resolve the final components and activation puzzles, the cost to the guide and the pair's relationship. He passes on accumulated knowledge about rebuilding, sustaining resistance and organizing cooperation. The energy of the magnetic pole reversal consumes him. Global catastrophe ends the present civilization. Bogdan and Mira survive and accept responsibility for what follows.

The design also anticipates leadership decisions for survivor communities. Don't assert the pair are literally the only humans alive or specify a survivor count. The intended advantage is greater capacity to question authority, not guaranteed virtue. End on a decision they make for themselves. Hope belongs after loss; do not declare the deaths justified by a successful machine.

## Hidden history — causal reference, not prologue narration

All dates, genetics, mythology and archaeological associations below belong to the game's speculative fiction. Don't present them as real science or history.

1. **Around 450,000 years before the present.** Nibiru, roughly three Earths in size on a 3,600-year orbit, is losing its atmosphere. King Anu's people need gold and tantalum particles for a protective shield. They establish African mines and Mesopotamian command centers. After more than 100,000 years of deep mining, the lower-ranking Igigi revolt. The initial motive for making humans is labor relief.
2. **The vote.** Enki and Ninhursag propose combining Anunnaki and local hominid ancestry. Enki, Adad and Ninurta defeat Enlil and Nergal 3–2 on intelligent workers. The first Adamu (“those of the earth”) are sterile. Enlil secretly builds in a drive to worship and obey. Later fertility and higher consciousness for selected populations are majority-backed changes known to Enlil. Don't confuse the public enhancement with the concealed constraint.
3. **First civilization.** A worldwide pyramid network supports operations and long-distance communication. Interstellar war devastates Mars and costs the family a brother. Seeing human cities turn toward armies and expansion, a grieving Enki fears exporting violence to the stars. **Enki** uses atmospheric systems, quakes, storms and electromagnetic disruption to destroy the cities. Survivors scatter. Enlil objects to the breakdown of planning; Adad changes sides.
4. **Atlantis.** A monitored second attempt yields sustainable pyramid energy, trade and human innovation. Resistance inherited from earlier populations becomes visible as independent questioning. Human–Anunnaki descendants, the Nephilim, combine unusual power with divided loyalties. Some resist both authorities and seek power over both. Independence alone does not make a person benevolent.
5. **Deluge, roughly 13,000 years ago.** Nibiru's approach causes gravitational disruption and tidal waves. **Enlil** secretly warns selected humans and teaches them to build arks. He does not trigger this disaster. An ice age follows. Tantalum depletion undermines ships, installations and protection at home. Anu orders withdrawal. Enki stays in penance.
6. **Third civilization, roughly 10,000 years ago onward.** The fictional account links Danube communities at Vinča and the Đerdap gorge/Lepenski Vir with a Slavic resistance legacy. Hospitality, shared burials, inquiry, meditation and cooperative governance show how independence can be practiced and taught. Migration, offers of rank and land, and political exploitation of religious and national divisions fracture the communities. Dramatize specific pressures and choices; never assign moral worth or obedience to real ethnic or religious groups.
7. **2087.** Without their creators, people reproduce the old hierarchies through institutions and ideologies. The last guardian concludes reform has failed. He selects two carriers and sells a healing expedition to Mira. Humanity itself is the “starseed”; the proposed inheritance is the ability to refuse, including the ability to refuse him.

## Browser continuity — spoilers and dependencies

The older demo recruits a pilot with two sacks of rice, one deferred, for four altars. The signed contract, empty clay pot and repeated question of returning are structural props. Changing the payment also affects the ending.

- **Suvi Jadran / Luka bez mora:** the customs officer remembers Mira swimming and finds the guide on four pre-flood manifests. Restored lights earn a distant thank-you; the guide loses memory. Water contains coordinates for four worlds.
- **Gromova šuma / Sveti hrast:** the root guardian is keeping an earlier promise to stop him. Lightning exposes his power. Four prior sacrifices establish the fifth cycle. A kiss under the oak changes what the pilot can imagine losing. A recorded song matches Mira's lullaby.
- **Ledeni sjever / Arhiv leda:** the archivist offers the pilot his unit's voices in exchange for Mira's memory. He cuts the connection. Footage of a living boy disproves the comforting idea that the previous world was already dead. Activation consumes everyone, including the pair. Mira knew when she signed. Pollen layers show a seed membrane capable of travel by light.
- **Crno ogledalo / Posljednji oltar:** Narcissus mirrors ship and contract, offering the sea back. Attachment is his leverage. The ring has four sockets, a handprint matching Mira's scar and a skyward orientation. Together the records explain a solution beyond the binary.

The demo offers a sixth cycle, shutting down the ring and staying together, or seeding other worlds while retaining Earth. The third path requires all four records and at least three trust. Those conditions are demo logic, not a campaign ending specification.

## Conflicts to keep visible

- The GDD tentatively suggests Europe; the opening explicitly commits to Egypt. Its two stops are the initial job, not a fixed global artifact count.
- The demo's placeholder pilot and named thunder figure are legacy roles. Do not import their names, nine-thousand-year flood clue, five-cycle arithmetic, Mira's foreknowledge or universal death into the campaign. No established alias connects the mythologies.
- The history kills one of five brothers but later lists all four of Enki's brothers departing. Leave the casualty unnamed and refer to the departing survivors collectively. Don't invent a resurrection.
- The long history counts three civilizations and proposes another. A subtitle or discarded title idea is not evidence for additional resets. Research notes and alternate names are not story events.
- A procedural run ending is not automatically a historical reset. Keep combat loss, demo replay and the campaign catastrophe distinct.
