# Sector 1: The Giza Approach (version 2)

This document owns the design of the playable sector in `game/`. Content lives in `game/js/data.js`, rules in `game/js/game.js`.

## Flow

Opening film (skippable) → ship selection → world map flight from the hangar on the north shore to Egypt (about 20 s, skippable) → sector map.

Chapters come in a fixed order. Egypt is one chapter of three sectors: Giza Approach, Nile, Aswan. Only the first sector is built. Planned between chapters: commander → short scene → repair and upgrade stop → world map flight. Ship, crew, modules, artifacts and damage carry over; the alarm and hunters reset.

## Ship

Standard Freight Cruiser: Hull 30, Fuel 6, Parts 5. Courier, Escort and Survey unlock later.

## Map

Entry Point (The Corridor checkpoint) → four routes of four stops → the Giza Gate (Captain Rashid). Neighbouring routes are linked after the second and third stop. Movement is allowed both ways. A straight run is five jumps from the Entry Point. The hangar is not a stop on this map: the crossing flight ends at the Entry Point and burns one drum, and the routes stay locked until it is resolved. The sector map uses the interface of the first prototype (title, supply bar, round stations, ship strip with Mira, Signal, Log and Ship). Signal is one scanner puzzle per sector (parts +3, fuel +1).

| Route | Stops |
| --- | --- |
| A, The Dead Coast (salvage) | Drowned Alexandria, Ship Graveyard, Salt Flats of Rosetta, The Lighthouse |
| B, The Dry River (people, trade) | Tanta Water Market, The Last Well, Ferrymen's Camp, Delta Clinic |
| C, Desert Road (combat) | Wadi Natrun, Broken Convoy, Rail Yard, Battery Seven |
| D, Buried Road (story) | Faiyum Lakebed, The Listening Dish, Saqqara Steps, Dahshur Shaft |

## Radio alarm and hunters

- Nothing hunts the ship until the Entry Point is resolved. Finishing it raises the alarm.
- After that, every new stop that makes noise moves the hunters one column forward. Traders and quiet choices do not.
- The hunters stay at least one column behind the last noisy stop. Flying back into their ground means two or three fights in a row with no repairs.

## Modules (from traders and risky stops)

Sand Skimmer, Scrap Armor, Overcharged Port Engine, Twin Cannon, Fuel Recycler, Field Medic Kit.

## Artifacts (last the whole run)

Copper Shard, Boatman's Knot, Forty Days Tablet, Silent Bell.

## Difficulty

Explorer: softer fights, a lost fight can be retried. Captain: a lost ship ends the expedition.

## Open before public release

The film's music in this repository is an original synthesized bed. Voices are ElevenLabs renders and most location art is AI generated; review licences and art before release.

## Result screens

Every job ends on a result screen that reads differently from the choice screen: gold for success, red when it cost something, blue-grey when the crew simply moved on. It lists gains, payments and losses. The backdrop alternates between the stop's own darkened picture and four paintings (`result_ramp`, `result_river`, `result_damaged`, `result_hull`) chosen by mood.

## Between the jobs

A dialogue insert follows each job and the Gate: large portrait, speaker, one line at a time, skippable. The lines and the trigger rule are in [Between the Jobs](../story/INSERTS.md).
