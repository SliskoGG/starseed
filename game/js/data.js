/* STARSEED v2 - content of Sector 1, The Giza Approach. Rules live in game.js; this file is only content.
   Effects: hull, fuel, parts, morale, crew (numbers), module, artifact, water, alert, reveal.
   A choice may have: cost (effects paid first), gain, risk {p, gain, text}, fight, puzzle, quiet. */
;(() => {
  'use strict';

  const modules = {
    skimmer: { name: 'Sand Skimmer', info: 'One free turn-back that the hunters do not notice.' },
    armor: { name: 'Scrap Armor', info: 'Your ship takes less damage in battle.' },
    engine: { name: 'Overcharged Port Engine', info: 'Run from the hunters once, without a fight.' },
    cannon: { name: 'Twin Cannon', info: 'Your drones hit harder.' },
    recycler: { name: 'Fuel Recycler', info: 'Every third jump costs no fuel.' },
    medkit: { name: 'Field Medic Kit', info: 'The crew survives one loss.' }
  };

  const artifacts = {
    shard: { name: 'Copper Shard', info: 'Shows what waits at the next stops, and what it may pay.' },
    knot: { name: "Boatman's Knot", info: 'Finds hidden fuel at every third new stop.' },
    tablet: { name: 'Forty Days Tablet', info: 'Call one storm that blinds the hunters.' },
    bell: { name: 'Silent Bell', info: 'The next mission does not raise the radio alarm.' }
  };

  const ship = {
    name: 'Standard Freight Cruiser',
    info: 'Former military transport. Converted for independent freight operations. Maintained and operated by Bogdan Voss.',
    hull: 30, fuel: 6, parts: 5, art: 'assets/img/ship0.webp'
  };

  const locked = [
    { name: 'Courier', art: 'assets/img/ship1.webp' },
    { name: 'Escort', art: 'assets/img/ship2.webp' },
    { name: 'Survey', art: 'assets/img/ship3.webp' }
  ];

  const crossing = [
    { who: 'MIRA', text: 'Voss? How long until we see land?', voice: 'mira_land', at: 2.5 },
    { who: 'BOGDAN', text: 'An hour. Less, if the wind holds.', voice: 'bogdan_hour', at: 6.5 },
    { who: 'MIRA', text: 'This used to be open sea.', voice: 'mira_sea', at: 11 },
    { who: 'OLD MAN', text: 'It was deeper here.', voice: 'oldman_deeper', at: 15 }
  ];

  const routes = { A: 'The Dead Coast', B: 'The Dry River', C: 'Desert Road', D: 'Buried Road' };

  const nodes = {
    start: {
      name: 'The Hangar', type: 'start', img: 'hangar',
      text: 'The doors stand open behind you. Across the water, out of sight, Egypt.'
    },
    m01: {
      name: 'Mission 01 - The Corridor', type: 'mission', img: 'checkpoint', quiet: true,
      text: 'The causeway emerges through the dust. Two gun batteries sit above it. To the west, the dry irrigation channel. The radio crackles.',
      lines: [['GUARD', 'Unregistered freighter. Heave to and pay the toll.'], ['BOGDAN', 'Channel or toll. Either way, after this they know our engine.']],
      choices: [
        { label: 'Slip through the irrigation channel', cost: { fuel: 1 }, text: 'Bogdan drops below the rim of the channel and flies it by hand. The batteries never turn.' },
        { label: 'Pay the toll', cost: { parts: 3 }, text: 'A crate goes down on a winch. The barrier light turns green.' },
        { label: 'Force the checkpoint', fight: { enemy: 'Corridor Patrol', level: 1 }, gain: { parts: 4 }, text: 'The patrol boat burns on the causeway. Bogdan strips what he can and lifts.' }
      ]
    },

    a1: {
      name: 'Drowned Alexandria', type: 'artifact', img: 'alexandria',
      text: 'Rooftops stand out of the salt. The old library is still flooded to the second floor.',
      lines: [['MIRA', 'The dry stacks are above the water line. I can reach them.'], ['BOGDAN', 'You have ten minutes.']],
      choices: [
        { label: 'Dive the library', gain: { artifact: 'shard' }, text: 'Mira comes up holding a sliver of copper wrapped in oilcloth. It is warm.', risk: { p: 0.4, gain: { artifact: 'shard', hull: -5 }, text: 'A wall gives way and catches the landing gear. Mira still comes up holding the copper.' } },
        { label: 'Strip the roof for parts', gain: { parts: 3 }, text: 'Copper pipe and two good pumps.' }
      ]
    },
    a2: {
      name: 'Ship Graveyard', type: 'fight', img: 'graveyard',
      text: 'Tankers lie on their sides for a kilometer. Someone has already cut into the nearest one.',
      choices: [
        { label: 'Strip the tankers', gain: { parts: 6 }, text: 'Valves, wire, a working compressor.', risk: { p: 0.5, fight: { enemy: 'Scavengers', level: 1 }, gain: { parts: 6, module: 'engine' }, text: 'Scavengers rise from inside the hulls. When it is over you find a port engine they were saving.' } },
        { label: 'Stay in the air', quiet: true, text: 'You pass over without landing.' }
      ]
    },
    a3: {
      name: 'Salt Flats of Rosetta', type: 'event', img: 'saltflats',
      text: 'A brown wall of dust is coming in from the west. The flats offer no cover.',
      choices: [
        { label: 'Land and sit it out', cost: { fuel: 1 }, text: 'You burn fuel to keep the filters clear until the storm passes.' },
        { label: 'Push through', text: 'The hull hisses for an hour, but holds.', risk: { p: 0.65, gain: { hull: -6 }, text: 'Grit tears two panels off the port side.' } }
      ]
    },
    a4: {
      name: 'The Lighthouse', type: 'event', img: 'lighthouse',
      text: 'A beacon on a dead shore is still transmitting, one tone every nine seconds.',
      lines: [['OLD MAN', 'It is counting. It has not finished.']],
      choices: [
        { label: 'Climb up and use the beacon', gain: { reveal: true, fuel: 1 }, text: 'From the lamp room the radio paints the whole approach. A sealed drum sits under the stairs.', risk: { p: 0.35, gain: { reveal: true, fuel: 1, alert: true }, text: 'You get your map and a drum of fuel. Someone on the other end heard you switch it on.' } },
        { label: 'Leave it counting', quiet: true, text: 'The tone follows you for a long way.' }
      ]
    },

    b1: {
      name: 'Tanta Water Market', type: 'trader', img: 'watermarket', quiet: true, shop: ['medkit'],
      text: 'Tankers, tarps and queues. Everything here is priced against water.',
      choices: []
    },
    b2: {
      name: 'The Last Well', type: 'event', img: 'well',
      text: 'A village keeps one well alive. Their children have had fever for a week.',
      lines: [['MIRA', 'Delta Clinic has the medicine. It is not far if you fly it.']],
      choices: [
        { label: 'Fly the medicine run', cost: { fuel: 1 }, gain: { morale: 1, parts: 5 }, text: 'You are back before dark. The village pays in everything it can spare.' },
        { label: 'Leave them spare parts for the pump', cost: { parts: 3 }, gain: { morale: 1, water: true }, text: 'The pump runs again. They load your hold with cans of clean water. Any trader will pay for it.' },
        { label: 'Take some fuel and go', quiet: true, gain: { fuel: 1, morale: -1 }, text: 'Nobody argues. Mira does not look at you.' }
      ]
    },
    b3: {
      name: "Ferrymen's Camp", type: 'event', img: 'camp',
      text: 'The river is gone but the ferrymen stayed. One of them used to serve a deck gun.',
      lines: [['GUNNER', 'Half now. The other half I take out of whatever we break.']],
      choices: [
        { label: 'Hire the gunner', cost: { parts: 4 }, gain: { crew: 1 }, text: 'She stows one bag in the passenger bay and goes straight to the turret.' },
        { label: 'Trade news and move on', quiet: true, gain: { reveal: true }, text: 'The ferrymen mark the patrol roads on your chart.' }
      ]
    },
    b4: {
      name: 'Delta Clinic', type: 'event', img: 'clinic',
      text: 'A nurse runs a ward out of a grain store. The generator coughs.',
      choices: [
        { label: 'Rest and patch up', cost: { fuel: 1 }, gain: { morale: 1, hull: 8 }, text: 'A night on the ground. The nurse\'s brother welds while you sleep.' },
        { label: 'Ask about the Gate', quiet: true, gain: { reveal: true }, text: 'She has treated Corridor Guard. She knows where the patrols go.' }
      ]
    },

    c1: {
      name: 'Wadi Natrun', type: 'fight', img: 'wadi',
      text: 'Raiders hold a fuel cache at the bottom of the wadi. They have not seen you yet.',
      lines: [['MIRA', 'Two drums down there. That is a long way south.'], ['BOGDAN', 'It is also their two drums.']],
      choices: [
        { label: 'Take the cache', fight: { enemy: 'Natrun Raiders', level: 1 }, gain: { fuel: 2, parts: 3 }, text: 'Two drums and a crate of spares go into the hold.' },
        { label: 'Fly the long way round', quiet: true, text: 'You keep the ridge between you and their lookouts.' }
      ]
    },
    c2: {
      name: 'Broken Convoy', type: 'fight', img: 'convoy',
      text: 'Six trucks, stopped in line. A distress call repeats on an open channel.',
      lines: [['BOGDAN', 'That recording is too clean.']],
      choices: [
        { label: 'Answer the call', gain: { parts: 6, fuel: 1 }, text: 'The call was real. The drivers share what they can.', risk: { p: 0.55, fight: { enemy: 'Ambush Crew', level: 1 }, gain: { parts: 7, fuel: 1 }, text: 'It was bait. The trucks were full, though.' } },
        { label: 'Ignore it', quiet: true, text: 'The voice fades behind you.' }
      ]
    },
    c3: {
      name: 'Rail Yard', type: 'trader', img: 'railyard', quiet: true, shop: ['armor', 'cannon', 'recycler', 'medkit'],
      text: 'A scrap baron sells out of a line of freight cars. Nothing has a price tag.',
      lines: [['OLD MAN', 'He sold this one before. To the same man.']],
      choices: []
    },
    c4: {
      name: 'Battery Seven', type: 'fight', img: 'battery',
      text: 'A Corridor Guard gun covers the road south. Its crew also runs the hunters\' radio relay.',
      lines: [['MIRA', 'Take the relay down and they lose us.']],
      choices: [
        { label: 'Take out the gun', fight: { enemy: 'Battery Seven', level: 2 }, gain: { parts: 6, module: 'skimmer', slow: true }, text: 'The relay goes with it. The hunters lose their bearing, and you find a sand skimmer in the shed.' },
        { label: 'Slip past below it', quiet: true, text: 'The barrel passes over you and does not stop.' }
      ]
    },

    d1: {
      name: 'Faiyum Lakebed', type: 'artifact', img: 'faiyum',
      text: 'A dry lake, white to the horizon. The Old Man walks out to a row of mooring posts.',
      lines: [['MIRA', 'The lake was gone before anyone mapped this.'], ['OLD MAN', 'It was here on Tuesdays.']],
      choices: [
        { label: 'Dig at the posts', cost: { parts: 2 }, gain: { artifact: 'knot' }, text: 'A tarred rope, knotted around nothing. He nods as if you found his keys.' },
        { label: 'Drill for water', cost: { parts: 1 }, gain: { morale: 1, water: true }, text: 'Brown, then clear. A trader would pay for this.' },
        { label: 'Leave', quiet: true, text: 'The Old Man goes quiet for a long while.' }
      ]
    },
    d2: {
      name: 'The Listening Dish', type: 'event', img: 'dish',
      text: 'A radio dish points at the ground. Its console still has power.',
      choices: [
        { label: 'Work the console', puzzle: true, text: '' },
        { label: 'Leave it alone', quiet: true, text: 'The dish keeps listening to the earth.' }
      ]
    },
    d3: {
      name: 'Saqqara Steps', type: 'artifact', img: 'saqqara',
      text: 'A doorway has opened in the side of the step pyramid since Mira\'s maps were drawn.',
      lines: [['MIRA', '"Ring once and no one hears." I think it means what is inside.']],
      choices: [
        { label: 'Let Mira go in', gain: { artifact: 'bell' }, text: 'She comes out with a small bronze bell. It makes no sound at all.', risk: { p: 0.35, gain: { artifact: 'bell', hull: -5 }, text: 'The lintel drops as she leaves and takes a landing strut with it. She has the bell.' } },
        { label: 'Copy the inscription and leave', quiet: true, gain: { morale: 1 }, text: 'Mira fills four pages and talks for an hour.' }
      ]
    },
    d4: {
      name: 'Dahshur Shaft', type: 'artifact', img: 'dahshur',
      text: 'A square shaft goes straight down beside a leaning pyramid. Warm air rises from it.',
      lines: [['OLD MAN', 'Not all of you come back the same number.']],
      choices: [
        { label: 'Descend', gain: { artifact: 'tablet', parts: 4 }, text: 'At the bottom lies a clay tablet, scored forty times.', risk: { p: 0.35, gain: { artifact: 'tablet', crew: -1 }, text: 'The rope parts on the way up. You bring back the tablet, and one fewer of you.' } },
        { label: 'Leave it', quiet: true, text: 'Some holes are just holes.' }
      ]
    },

    gate: {
      name: 'The Giza Gate', type: 'boss', img: 'gate',
      text: 'The Guard cruiser hangs across the only gap in the wall. Beyond it, the plateau.',
      lines: [['RASHID', 'Voss. I have been listening to your engine since the coast.'], ['BOGDAN', 'Then you know it runs fine.'], ['RASHID', 'Then this is the toll you cannot pay.']],
      choices: [{ label: 'Break through', fight: { enemy: 'Captain Rashid', level: 1, boss: true }, text: 'The Corridor Guard cruiser lists, drops, and buries its nose in the sand. The Gate is open.' }]
    }
  };

  // layout: x = column, y = route row
  const layout = { start: [0, 1.5], m01: [1, 1.5], gate: [6, 1.5] };
  const edges = [['start', 'm01']];
  'abcd'.split('').forEach((r, i) => {
    for (let k = 1; k <= 4; k++) layout[r + k] = [k + 1, i];
    edges.push(['m01', r + '1'], [r + '1', r + '2'], [r + '2', r + '3'], [r + '3', r + '4'], [r + '4', 'gate']);
  });
  // crossings between neighbouring routes after the second stop
  edges.push(['a2', 'b3'], ['b2', 'c3'], ['c2', 'd3'], ['b3', 'a4'], ['c3', 'b4'], ['d3', 'c4']);

  window.DATA = { modules, artifacts, ship, locked, crossing, routes, nodes, layout, edges };
})();
