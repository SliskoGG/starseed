/* STARSEED v2 - flow: title > opening film > ship > world map crossing > Sector 1 map. */
;(() => {
  'use strict';
  const D = window.DATA, $ = s => document.querySelector(s);
  const app = $('#app'), screen = $('#screen'), over = $('#over'), note = $('#notice');
  const field = $('#battle'), dish = $('#signal'), scenery = $('#scenery');
  const SAVE = 'starseed2.save', PREFS = 'starseed2.prefs';
  const MAXHULL = D.ship.hull;

  const read = (k, fallback) => {
    try { return JSON.parse(localStorage.getItem(k)) ?? fallback; } catch { return fallback; }
  };
  const write = (k, v) => {
    try { v === null ? localStorage.removeItem(k) : localStorage.setItem(k, JSON.stringify(v)); } catch { /* private mode */ }
  };

  const prefs = Object.assign({ sound: true, easy: true }, read(PREFS, {}));
  let g = read(SAVE, null);
  if (g && (g.v !== 2 || !D.nodes[g.node])) g = null;
  let battle = null, puzzle = null, timers = [], busy = false, noteTimer = 0, shownAt = 0, drawnTall = false;

  const img = name => 'assets/img/' + name + '.webp';
  const clamp = (n, a, b) => Math.min(b, Math.max(a, n));
  const esc = s => String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/"/g, '&quot;');
  const col = id => D.layout[id][0];
  const has = m => g.modules.includes(m);
  const owns = a => g.artifacts.includes(a);
  const neighbours = id => D.edges.flatMap(([a, b]) => a === id ? [b] : b === id ? [a] : []);
  const portraitLayout = () => window.matchMedia('(max-aspect-ratio: 1/1)').matches;
  const later = (fn, ms) => timers.push(setTimeout(fn, ms));
  const clearTimers = () => { timers.forEach(clearTimeout); timers = []; };

  // seeded so that reloading does not reroll an outcome
  function roll() {
    g.seed = (Math.imul(g.seed, 1664525) + 1013904223) >>> 0;
    return g.seed / 4294967296;
  }

  function save() { if (g) write(SAVE, g); }
  function say(text) {
    note.textContent = text;
    note.classList.add('show');
    clearTimeout(noteTimer);
    noteTimer = setTimeout(() => note.classList.remove('show'), 3200);
  }

  /* ---------- screens ---------- */
  function show(name, bg, html) {
    clearTimers();
    window.sound.hush();
    app.dataset.page = name;
    closeSheet();
    const video = screen.querySelector('video');
    if (video) video.pause();
    scenery.style.backgroundImage = bg ? 'url("' + bg + '")' : 'none';
    field.hidden = dish.hidden = true;
    screen.hidden = false;
    screen.innerHTML = html;
    screen.scrollTop = 0;
    busy = false;
    shownAt = performance.now();
  }

  function buttons(list) {
    return '<div class="choices">' + list.map((c, i) =>
      '<button type="button" class="choice' + (c.primary ? ' primary' : '') + '" data-i="' + i + '"' + (c.disabled ? ' disabled' : '') + '>' +
      '<span>' + c.label + '</span>' + (c.hint ? '<small>' + c.hint + '</small>' : '') + '</button>').join('') + '</div>';
  }
  function bind(root, list) {
    root.querySelectorAll('.choice').forEach(b => b.onclick = e => {
      // the second click of a double-click must not press a button that has only just appeared
      if (busy || (e.detail > 1 && performance.now() - shownAt < 500)) return;
      window.sfx('tap');
      list[+b.dataset.i].run();
    });
    (root.querySelector('.choice.primary:not(:disabled)') || root.querySelector('.choice:not(:disabled)'))?.focus({ preventScroll: true });
  }

  // a story card: location image, description, dialogue in screenplay layout, choices
  function card({ bg, tag, title, text, lines = [], list, stats = true }) {
    show('card', bg, '<article class="card">' + (stats ? hud() : '') +
      '<p class="tag">' + tag + '</p><h1>' + title + '</h1>' +
      (text ? '<p class="action">' + text + '</p>' : '') +
      lines.map(([who, line]) => '<p class="line"><b>' + who + '</b>' + line + '</p>').join('') +
      buttons(list) + '</article>');
    bind(screen, list);
  }

  function sheet(title, html, list = [{ label: 'Close', primary: true, run: closeSheet }]) {
    over.innerHTML = '<section class="sheet" role="dialog" aria-modal="true" aria-label="' + esc(title) + '"><h2>' + title + '</h2>' + html + buttons(list) + '</section>';
    over.hidden = false;
    screen.inert = true;
    shownAt = performance.now();
    bind(over, list);
  }
  function closeSheet() {
    over.hidden = true;
    over.innerHTML = '';
    screen.inert = false;
    // the screen may have been turned while the sheet was open
    if (app.dataset.page === 'map' && !busy && drawnTall !== portraitLayout()) map();
  }

  /* ---------- title, film, ship ---------- */
  function title() {
    window.sound.music(prefs.sound);
    const list = [];
    if (g && !g.over) list.push({ label: 'Continue', primary: true, run: resume });
    list.push({ label: 'New expedition', primary: !list.length, run: () => g && !g.over ? sheet('Start over?', '<p>The expedition in progress will be lost.</p>', [
      { label: 'Start over', run: film }, { label: 'Keep it', primary: true, run: closeSheet }]) : film() });
    list.push({ label: 'How to play', run: help });
    list.push({ label: 'Sound: ' + (prefs.sound ? 'on' : 'off'), run: () => { toggleSound(); title(); } });
    show('title', img('hangar_night'), '<div class="titlebox"><h1 class="wordmark">STARSEED</h1><p class="sub">Sector 1 · The Giza Approach</p>' + buttons(list) + '</div>');
    bind(screen, list);
  }
  function toggleSound() {
    prefs.sound = !prefs.sound;
    write(PREFS, prefs);
    window.sound.enable(prefs.sound);
    window.sound.music(prefs.sound);
  }
  function help() {
    sheet('How to play',
      '<p><b>The map.</b> Four routes lead from the Corridor to the Giza Gate. Each jump costs 1 fuel. You may cross between neighbouring routes, and you may turn back.</p>' +
      '<p><b>The radio alarm.</b> Nothing hunts you until the first mission is done. After that, every mission that makes noise brings the hunters one step closer behind you. Fly back into them and you fight two or three times in a row, with no repairs.</p>' +
      '<p><b>Battle.</b> Battles start paused. Choose a drone, tap a lane to launch it, then press Start. Scout beats Lancer, Lancer beats Gunship, Gunship beats Scout. Pause at any time to give orders.</p>' +
      '<p><b>Crew and morale.</b> A bigger crew recharges battle energy faster. Higher morale makes your drones hit harder.</p>' +
      '<p><b>Damage stays.</b> Repair at traders, or patch the hull from the map using parts.</p>');
  }

  function film() {
    show('film', null, '<div class="film"><video src="assets/video/opening.mp4" playsinline controls></video><button type="button" class="skip">Skip film</button></div>');
    window.sound.music(false);
    const video = screen.querySelector('video');
    const done = () => { window.sound.music(prefs.sound); ships(); };
    video.muted = !prefs.sound;
    video.onended = done;
    video.onerror = () => say('The film could not be played here. Use Skip film.');
    screen.querySelector('.skip').onclick = done;
    video.play().catch(() => say('Press play to start the film.'));
  }

  function ships() {
    const s = D.ship;
    show('ships', img('hangar'), '<div class="shipselect"><p class="tag">Choose your ship</p><div class="fleet">' +
      '<article class="vessel chosen"><h2>' + s.name + '</h2><img src="' + s.art + '" alt=""><p>' + s.info + '</p>' +
      '<p class="nums">Hull ' + s.hull + ' · Fuel ' + s.fuel + ' · Parts ' + s.parts + '</p><p class="dim">Standard weapons and sensors</p></article>' +
      D.locked.map(x => '<article class="vessel locked"><h2>' + x.name + '</h2><img src="' + x.art + '" alt=""><p class="dim">Locked. Unlocks later.</p></article>').join('') +
      '</div><div class="row"></div></div>');
    const list = [
      { label: 'Begin Expedition', primary: true, run: begin },
      { label: 'Difficulty: ' + (prefs.easy ? 'Explorer' : 'Captain'), hint: prefs.easy ? 'Softer fights. A lost fight can be retried.' : 'A lost ship ends the expedition.', run: () => { prefs.easy = !prefs.easy; write(PREFS, prefs); ships(); } }
    ];
    screen.querySelector('.row').innerHTML = buttons(list);
    bind(screen, list);
  }

  function begin() {
    g = {
      v: 2, easy: prefs.easy, node: 'start', hull: D.ship.hull, fuel: D.ship.fuel, parts: D.ship.parts, crew: 3, morale: 3,
      modules: [], artifacts: [], visited: { start: true }, done: { start: true }, cleared: {}, alarm: false, hunters: -1,
      water: false, reveal: false, skimmed: false, engineUsed: false, medUsed: false, tabletUsed: false,
      jumps: 0, discoveries: 0, fights: 0, seed: (Date.now() % 4294967295) >>> 0, pending: null, over: false, crossed: false
    };
    save();
    crossing();
  }

  /* ---------- world map ---------- */
  function crossing() {
    const path = 'M 566 112 C 610 190, 560 300, 640 405';
    show('world', null, '<div class="world"><svg viewBox="0 0 1000 560" preserveAspectRatio="xMidYMid slice" aria-label="World map: from the hangar south to Egypt">' +
      '<rect width="1000" height="560" fill="#0b1820"/>' +
      // north shore
      '<path class="land" d="M0 0H1000V78L940 92 880 74 820 104 760 90 700 128 668 108 640 150 612 142 590 118 552 108 520 130 505 172 488 182 470 142 448 120 430 150 455 196 478 218 452 222 420 190 386 150 340 128 300 146 270 196 232 214 196 204 150 236 96 232 40 252 0 244Z"/>' +
      // old coastline and shrunken sea
      '<path class="oldsea" d="M0 330 90 318 190 336 300 322 400 352 500 340 600 362 700 346 800 366 900 348 1000 362"/>' +
      '<path class="sea" d="M90 282 180 258 290 272 380 244 470 268 560 252 650 284 760 262 870 286 930 268 900 312 780 318 660 330 540 310 420 318 300 296 190 308Z"/>' +
      // Africa
      '<path class="land" d="M0 392L90 378 170 396 260 386 330 420 390 452 470 440 520 410 565 414 600 392 640 384 668 396 700 388 742 398 790 392 800 420 836 470 860 560H0Z"/>' +
      '<path class="land" d="M806 560L780 430 806 392 850 370 900 388 1000 380V560Z"/>' +
      '<path class="nile" d="M642 392 648 405 640 422 652 455 646 490 660 520 655 560M642 392 622 386M642 392 662 387"/>' +
      '<path class="flight ghost" d="' + path + '"/><path class="flight live" pathLength="1" d="' + path + '"/>' +
      '<g class="pin"><circle cx="566" cy="112" r="7"/><text x="580" y="108">HANGAR</text></g>' +
      '<g class="pin target"><circle cx="640" cy="405" r="7"/><text x="656" y="420">GIZA</text></g>' +
      '<g class="craft"><path d="M14 0L-10 8-4 0-10-8Z"/></g>' +
      '</svg><p class="subtitle" role="status"></p><button type="button" class="skip">Skip the flight</button></div>');
    const craft = screen.querySelector('.craft'), line = screen.querySelector('.flight.live'), sub = screen.querySelector('.subtitle');
    const svg = screen.querySelector('svg');
    if (portraitLayout()) svg.setAttribute('viewBox', '430 40 360 430');
    const arrive = () => { cancelAnimationFrame(frame); g.crossed = true; save(); sectorIntro(); };
    let frame = 0, start = 0;
    const length = line.getTotalLength(), duration = 20000;
    const step = now => {
      if (!screen.contains(line)) return;
      start = start || now;
      const p = clamp((now - start) / duration, 0, 1);
      const real = line.getPointAtLength(p * length), ahead = line.getPointAtLength(Math.min(length, p * length + 2));
      const back = line.getPointAtLength(Math.max(0, p * length - 2));
      const angle = Math.atan2(ahead.y - back.y, ahead.x - back.x) * 180 / Math.PI;
      craft.setAttribute('transform', 'translate(' + real.x + ' ' + real.y + ') rotate(' + angle + ')');
      line.style.strokeDashoffset = 1 - p;
      if (p < 1) frame = requestAnimationFrame(step);
    };
    frame = requestAnimationFrame(step);
    window.sfx('travel');
    D.crossing.forEach(c => later(() => {
      sub.innerHTML = '<b>' + c.who + ' (ON INTERCOM)</b>' + c.text;
      window.sound.say(c.voice);
    }, c.at * 1000));
    later(arrive, duration + 1500);
    screen.querySelector('.skip').onclick = arrive;
  }

  function sectorIntro() {
    card({
      bg: img('airstrip'), tag: 'Egypt · Sector 1 of 3', title: 'The Giza Approach', stats: false,
      text: 'The coast comes up brown and flat. Between you and the plateau: the Corridor, four ways across the delta, and one Gate.',
      lines: [['BOGDAN', 'Nobody knows we are here. Let\'s keep it that way as long as we can.']],
      list: [{ label: 'Open the sector map', primary: true, run: map }]
    });
  }

  /* ---------- sector map ---------- */
  function hud() {
    const chip = (k, v, warn) => '<span class="' + (warn ? 'warn' : '') + '"><small>' + k + '</small><b>' + v + '</b></span>';
    return '<div class="hud">' + chip('Hull', g.hull + '/' + MAXHULL, g.hull <= 10) + chip('Fuel', g.fuel, g.fuel <= 1) +
      chip('Parts', g.parts) + chip('Crew', g.crew) + chip('Morale', g.morale, g.morale <= 1) + '</div>';
  }
  const hunted = id => g.alarm && col(id) <= g.hunters && !g.cleared[id];
  const jumpFree = () => has('recycler') && (g.jumps + 1) % 3 === 0;
  const known = id => g.visited[id] || g.reveal || (owns('shard') && neighbours(g.node).includes(id));

  function map() {
    if (!g) return title();
    if (g.over) return title();
    save();
    const tall = drawnTall = portraitLayout();
    const pos = id => {
      const [x, y] = D.layout[id];
      return tall ? [14 + y * 24, 93 - x * 14.4] : [6 + x * 14.6, 15 + y * 23.4];
    };
    const near = neighbours(g.node);
    const lines = D.edges.map(([a, b]) => {
      const [x1, y1] = pos(a), [x2, y2] = pos(b);
      const cls = (a === g.node || b === g.node) ? 'open' : (g.visited[a] && g.visited[b]) ? 'flown' : '';
      return '<line class="' + cls + '" x1="' + x1 + '" y1="' + y1 + '" x2="' + x2 + '" y2="' + y2 + '"/>';
    }).join('');
    const nodes = Object.keys(D.layout).map(id => {
      const n = D.nodes[id], [x, y] = pos(id), here = id === g.node;
      const cls = ['node', n.type, here ? 'here' : '', near.includes(id) ? 'near' : '', g.done[id] ? 'done' : '', hunted(id) ? 'hunted' : ''].join(' ');
      const label = id === 'm01' ? 'Mission 01' : n.name;
      return '<button type="button" class="' + cls + '" data-node="' + id + '" style="left:' + x + '%;top:' + y + '%" aria-label="' + esc(n.name + (here ? ', you are here' : '') + (hunted(id) ? ', hunters here' : '')) + '"><i>' + (here ? '' : hunted(id) ? '!' : g.done[id] ? '✓' : '') + '</i><span>' + label + '</span></button>';
    }).join('');
    const routeNames = tall ? '' : Object.values(D.routes).map((name, i) =>
      '<span class="route" style="left:35.2%;top:' + (6.5 + i * 23.4) + '%">' + name + '</span>').join('');
    const status = !g.alarm ? 'Radio quiet. Nobody is hunting you.' :
      g.hunters < 1 ? 'Alarm raised. The hunters are leaving the coast.' : 'Hunters are behind you. Places marked ! are theirs.';
    show('map', img('saltflats'), '<section class="sector">' +
      '<header><div><p class="tag">Egypt · Sector 1</p><h2>The Giza Approach</h2></div>' + hud() + '</header>' +
      '<div class="plot"><svg viewBox="0 0 100 100" preserveAspectRatio="none">' + lines + '</svg>' + routeNames + nodes + '</div>' +
      '<p class="legend"><span class="fight">Combat</span><span class="trader">Trader</span><span class="artifact">Buried</span><span class="event">Unknown</span></p>' +
      '<p class="status ' + (g.alarm ? 'alarm' : '') + '">' + status + ' Jumps to the Gate: ' + jumpsToGate() + '.</p>' +
      '<nav><button type="button" data-do="here">' + (D.nodes[g.node].shop && g.done[g.node] ? 'Trade here' : 'Look around') + '</button>' +
      '<button type="button" data-do="patch"' + (g.parts < 1 || g.hull >= MAXHULL ? ' disabled' : '') + '>Patch hull <small>1 part · +3</small></button>' +
      (owns('tablet') && !g.tabletUsed && g.alarm ? '<button type="button" data-do="storm">Call the storm</button>' : '') +
      '<button type="button" data-do="kit">Ship and finds</button><button type="button" data-do="menu">Menu</button></nav></section>');
    screen.querySelectorAll('[data-node]').forEach(b => b.onclick = () => inspect(b.dataset.node));
    screen.querySelectorAll('[data-do]').forEach(b => b.onclick = () => {
      window.sfx('tap');
      const what = b.dataset.do;
      if (what === 'menu') return menu();
      if (what === 'kit') return kit();
      if (what === 'here') return lookAround();
      if (what === 'patch' && g.parts > 0 && g.hull < MAXHULL) {
        g.parts--; g.hull = Math.min(MAXHULL, g.hull + 3); save(); map(); say('Hull patched.');
      }
      if (what === 'storm') {
        g.tabletUsed = true; g.hunters = Math.max(0, g.hunters - 3); g.cleared = {}; save(); map(); window.sfx('thunder'); say('A wall of sand rises behind you. The hunters lose your trail.');
      }
    });
  }

  function jumpsToGate() {
    const seen = new Set([g.node]);
    let ring = [g.node], n = 0;
    while (ring.length && !ring.includes('gate')) {
      ring = ring.flatMap(neighbours).filter(id => !seen.has(id) && seen.add(id));
      n++;
    }
    return n;
  }

  function lookAround() {
    const n = D.nodes[g.node];
    if (!g.done[g.node]) return encounter(g.node);
    if (n.shop) return trader(g.node);
    say(g.node === 'start' ? n.text : 'Nothing more to do at ' + n.name + '.');
  }
  function menu() {
    sheet('Menu', '<p class="dim">The expedition is saved automatically.</p>', [
      { label: 'Back to the map', primary: true, run: closeSheet },
      { label: 'How to play', run: help },
      { label: 'Sound: ' + (prefs.sound ? 'on' : 'off'), run: () => { toggleSound(); closeSheet(); menu(); } },
      { label: 'Main menu', run: title }
    ]);
  }
  function kit() {
    const row = x => '<li><b>' + x.name + '</b> ' + x.info + '</li>';
    const mods = g.modules.map(m => row(D.modules[m])).join(''), arts = g.artifacts.map(a => row(D.artifacts[a])).join('');
    sheet('Ship and finds', '<p>' + D.ship.name + '</p><h3>Modules</h3><ul>' + (mods || '<li class="dim">None fitted.</li>') +
      '</ul><h3>Artifacts</h3><ul>' + (arts || '<li class="dim">Nothing recovered.</li>') + '</ul>' + (g.water ? '<p>Clean water aboard. A market would buy it.</p>' : ''));
  }

  function inspect(id) {
    window.sfx('page');
    const n = D.nodes[id];
    if (id === g.node) return lookAround();
    const near = neighbours(g.node).includes(id);
    const kinds = { start: 'Home', mission: 'Mission', fight: 'Combat likely', trader: 'Trader', artifact: 'Something buried', event: 'Unknown business', boss: 'Commander' };
    const route = /^[a-d]\d/.test(id) ? D.routes[id[0].toUpperCase()] + ' · ' : '';
    let body = '<p class="tag">' + route + kinds[n.type] + '</p>';
    body += '<p>' + (known(id) || n.type === 'mission' || n.type === 'boss' ? n.text : 'Too far to make out. Land to learn more.') + '</p>';
    if (known(id) && !g.done[id] && n.choices?.length) body += '<ul>' + n.choices.map(c => '<li>' + c.label + (owns('shard') && c.gain ? ' <span class="dim">(' + describe(c.gain) + (c.risk ? ', ' + Math.round(c.risk.p * 100) + '% trouble' : '') + ')</span>' : '') + '</li>').join('') + '</ul>';
    if (hunted(id)) body += '<p class="danger">Hunters hold this place. Expect ' + gauntletSize(id) + ' fights in a row, with no repairs between them.</p>';
    if (!near) return sheet(n.name, body + '<p class="dim">Out of range. Fly there one stop at a time.</p>');
    const free = jumpFree();
    const cost = free ? 'No fuel cost' : g.fuel > 0 ? 'Fuel -1' : 'No fuel: burn the reserve, hull -6';
    sheet(n.name, body, [
      { label: 'Fly there', hint: cost, primary: true, disabled: !free && g.fuel < 1 && g.hull <= 6, run: () => travel(id) },
      { label: 'Cancel', run: closeSheet },
      ...(!free && g.fuel < 1 && g.hull <= 6 ? [{ label: 'Abandon the expedition', hint: 'Stranded: no fuel and no reserve.', run: () => lose('The tanks are dry and the reserve would tear the hull apart. The desert keeps the cruiser.') }] : [])
    ]);
  }

  function travel(id) {
    if (busy || !neighbours(g.node).includes(id)) return;
    closeSheet();
    const free = jumpFree();
    if (!free) {
      if (g.fuel > 0) g.fuel--;
      else if (g.hull > 6) g.hull -= 6;
      else return;
    }
    g.jumps++;
    const from = screen.querySelector('[data-node="' + g.node + '"]'), to = screen.querySelector('[data-node="' + id + '"]');
    g.from = g.node;
    g.node = id;
    g.pending = { arrive: id };
    save();
    window.sfx(id === 'gate' ? 'guardian' : 'travel');
    if (!from || !to) return arrive(id);
    busy = true;
    screen.inert = true; // no patching, menus or second jumps while in flight
    const craft = document.createElement('div');
    craft.className = 'jump';
    craft.style.left = from.style.left;
    craft.style.top = from.style.top;
    screen.querySelector('.plot').append(craft);
    craft.getBoundingClientRect();
    craft.style.left = to.style.left;
    craft.style.top = to.style.top;
    later(() => { busy = false; arrive(id); }, 750);
  }

  const gauntletSize = id => clamp(2 + g.hunters - col(id), 2, 3);

  function arrive(id) {
    const first = !g.visited[id];
    g.visited[id] = true;
    if (first && owns('knot') && ++g.discoveries % 3 === 0) { g.fuel++; say("The Boatman's Knot turns. You find a buried drum: fuel +1."); }
    if (hunted(id)) return hunters(id);
    g.pending = null;
    save();
    if (!g.done[id]) return encounter(id);
    if (D.nodes[id].shop) return trader(id);
    map();
  }

  /* ---------- hunters ---------- */
  function hunters(id) {
    // won = fights of this chain already behind us, so that a reload resumes the chain
    const chain = g.pending?.arrive === id && g.pending.won ? g.pending : null;
    g.pending = chain || { arrive: id };
    save();
    const after = () => { g.cleared[id] = true; g.pending = null; save(); arrive(id); };
    if (!chain && has('skimmer') && !g.skimmed && col(id) < col(g.from || id)) {
      g.skimmed = true;
      g.cleared[id] = true;
      save();
      say('The sand skimmer hides your turn. The hunters miss you, this once.');
      return arrive(id);
    }
    const total = chain ? chain.total : gauntletSize(id);
    const next = k => card({
      bg: img('checkpoint'), tag: 'No time for repairs', title: 'Another one is closing', text: 'The wreck is still falling when the next contact comes over the ridge.',
      list: [{ label: 'Fight', primary: true, run: () => run(k) }]
    });
    const run = k => startFight({ enemy: 'Hunter ' + (k + 1) + ' of ' + total, level: k === total - 1 ? 2 : 1, noFlee: true }, D.nodes[id].img, () => {
      if (k + 1 < total) {
        g.pending = { arrive: id, won: k + 1, total };
        save();
        next(k + 1);
      } else after();
    });
    if (chain) return next(chain.won);
    const list = [{ label: 'Stand and fight', hint: total + ' fights in a row', primary: true, run: () => run(0) }];
    if (has('engine') && !g.engineUsed) list.push({ label: 'Burn the port engine and run', hint: 'Once only', run: () => { g.engineUsed = true; after(); } });
    window.sfx('alarm');
    card({
      bg: img('checkpoint'), tag: 'Radio alarm', title: 'You flew back into them', text: 'The Corridor Guard followed your engine all the way here.',
      lines: [['GUARD', 'Freighter in sight. All units.'], ['BOGDAN', 'Hold on to something.']], list
    });
  }

  /* ---------- encounters ---------- */
  const describe = d => Object.entries(d || {}).map(([k, v]) => {
    if (k === 'module') return D.modules[v].name;
    if (k === 'artifact') return D.artifacts[v].name;
    if (k === 'water') return 'clean water';
    if (k === 'reveal') return 'map of the approach';
    if (k === 'alert') return 'the hunters heard';
    if (k === 'slow') return 'hunters fall back';
    return k + ' ' + (v > 0 ? '+' : '') + v;
  }).join(' · ');
  const costText = d => d ? Object.entries(d).map(([k, v]) => k + ' -' + v).join(' · ') : '';
  const affordable = cost => !cost || Object.entries(cost).every(([k, v]) => g[k] >= v);

  function encounter(id) {
    const n = D.nodes[id];
    if (n.shop) { complete(id, { quiet: true }); return trader(id); }
    g.pending = { arrive: id };
    save();
    const list = n.choices.map(c => ({
      label: c.label,
      hint: [costText(c.cost), c.fight ? 'Fight' : '', c.puzzle ? 'Puzzle' : '', c.risk ? 'Risky' : '', c.gain && (c.fight || owns('shard')) ? describe(c.gain) : ''].filter(Boolean).join(' · '),
      disabled: !affordable(c.cost),
      run: () => choose(id, c)
    }));
    // the Corridor must never be a dead end
    if (list.every(x => x.disabled)) list.push({ label: 'Back off and try later', run: () => { g.pending = null; map(); } });
    window.sfx(id === 'gate' ? 'guardian' : 'page');
    card({ bg: img(n.img), tag: id === 'gate' ? 'Commander' : id === 'm01' ? 'Mission' : D.routes[id[0].toUpperCase()], title: n.name, text: n.text, lines: n.lines, list });
  }

  function choose(id, c) {
    if (c.puzzle) return listen(id);
    let outcome = c;
    if (c.risk && roll() < c.risk.p) outcome = c.risk;
    const paid = () => Object.entries(c.cost || {}).forEach(([k, v]) => { g[k] -= v; });
    paid();
    if (outcome.fight) {
      // remember the choice: leaving or reloading restarts this fight, without a new roll
      g.pending = { arrive: id, choice: D.nodes[id].choices.indexOf(c), risk: outcome !== c };
      save();
      return engage(id, c, outcome);
    }
    finish(id, c, outcome.text, outcome.gain || {});
  }

  function engage(id, c, outcome) {
    const fight = () => startFight(outcome.fight, D.nodes[id].img, fled => {
      if (fled) return finish(id, c, 'You break off with the hull intact enough to fly, and nothing to show for it.', {});
      finish(id, c, outcome.text, outcome.gain || {});
    });
    // a surprise needs a beat before the battle opens
    if (outcome !== c) return card({ bg: img(D.nodes[id].img), tag: 'Contact', title: 'It was not empty', text: 'Engines start behind you.', list: [{ label: 'Fight', primary: true, run: fight }] });
    fight();
  }

  function apply(gain) {
    const notes = [];
    for (const [k, v] of Object.entries(gain)) {
      if (k === 'module') { if (!has(v)) g.modules.push(v); else g.parts += 3; }
      else if (k === 'artifact') { if (!owns(v)) g.artifacts.push(v); }
      else if (k === 'water' || k === 'reveal') g[k] = v;
      else if (k === 'hull') g.hull = clamp(g.hull + v, 1, MAXHULL);
      else if (k === 'crew') {
        if (v < 0 && has('medkit') && !g.medUsed) { g.medUsed = true; notes.push('The field medic kit saves a life.'); continue; }
        g.crew = clamp(g.crew + v, 1, 6);
      }
      else if (k === 'morale') g.morale = clamp(g.morale + v, 1, 5);
      else if (k === 'fuel' || k === 'parts') g[k] = Math.max(0, g[k] + v);
    }
    return notes;
  }

  // marks a stop as done and moves the radio alarm
  function complete(id, c, gain = {}) {
    if (g.done[id]) return '';
    g.done[id] = true;
    g.pending = null;
    const quiet = D.nodes[id].quiet || c.quiet;
    const before = g.hunters;
    let radio = '';
    if (id === 'm01') {
      g.alarm = true;
      g.hunters = 0;
      radio = 'The radio wakes up. Every Guard post now has your engine signature. From here on, noise brings them closer.';
    } else if (g.alarm && !quiet && id !== 'gate') {
      // the bell covers the next mission, not the stop where it was found
      if (owns('bell') && !g.bellUsed && gain.artifact !== 'bell') { g.bellUsed = true; radio = 'The Silent Bell hums. No alarm goes out.'; }
      else {
        g.hunters = Math.min(col(id) - 1, g.hunters + 1);
        if (g.hunters > before) radio = 'The radio crackles. The hunters have moved up.';
      }
    }
    if (g.alarm && gain.alert) g.hunters = Math.min(col(id) - 1, g.hunters + 1);
    if (gain.slow) { g.hunters = Math.max(0, g.hunters - 2); radio = 'The relay is dead. The hunters fall back.'; }
    if (g.hunters > before) g.cleared = {};
    return radio;
  }

  function finish(id, c, text, gain) {
    const notes = apply(gain);
    const radio = complete(id, c, gain);
    save();
    if (id === 'gate') return victory(text);
    const summary = [describe(gain), ...notes].filter(Boolean).join(' · ');
    if (radio) window.sfx(id === 'm01' ? 'alarm' : 'signal');
    card({
      bg: img(D.nodes[id].img), tag: D.nodes[id].name, title: c.label, text,
      lines: radio ? [['RADIO', radio]] : [],
      list: [{ label: summary ? 'Take it and go' : 'Go', hint: summary, primary: true, run: map }]
    });
  }

  function listen(id) {
    screen.hidden = true;
    dish.hidden = false;
    app.dataset.page = 'puzzle';
    puzzle = window.signalPuzzle(dish, {
      chapter: 1, seed: g.seed || 7, easy: g.easy, bg: img('dish'), motion: true, label: 'The Listening Dish',
      reward: 'fuel +1 · map of the approach',
      winText: 'Under the static, a survey voice reads out fuel caches and patrol roads, one after another.',
      loseText: 'The dish sends one loud pulse into the sky.'
    }, r => {
      puzzle?.destroy();
      puzzle = null;
      dish.innerHTML = '';
      dish.hidden = true;
      screen.hidden = false;
      app.dataset.page = 'card';
      if (r.aborted) return encounter(id);
      if (r.won) finish(id, { label: 'The dish answers' }, 'You copy the chart and siphon the standby tank.', { fuel: 1, reveal: true });
      else finish(id, { label: 'Signal lost' }, 'Somewhere a receiver lights up.', { alert: true });
    });
  }

  /* ---------- traders ---------- */
  function trader(id) {
    const n = D.nodes[id];
    g.pending = null;
    save();
    const prices = { medkit: 5, armor: 7, cannon: 8, recycler: 6 };
    const trade = (ok, change, msg) => () => { if (!ok()) return; change(); window.sfx('charge'); save(); trader(id); say(msg); };
    const list = [
      { label: 'Repair the hull (+8)', hint: '2 parts', disabled: g.parts < 2 || g.hull >= MAXHULL, run: trade(() => g.parts >= 2 && g.hull < MAXHULL, () => { g.parts -= 2; g.hull = Math.min(MAXHULL, g.hull + 8); }, 'Hull repaired.') },
      { label: 'Buy fuel (+1)', hint: '3 parts', disabled: g.parts < 3, run: trade(() => g.parts >= 3, () => { g.parts -= 3; g.fuel++; }, 'One drum loaded.') },
      ...n.shop.filter(m => !has(m)).map(m => ({ label: D.modules[m].name, hint: prices[m] + ' parts · ' + D.modules[m].info, disabled: g.parts < prices[m], run: trade(() => g.parts >= prices[m] && !has(m), () => { g.parts -= prices[m]; g.modules.push(m); }, D.modules[m].name + ' fitted.') }))
    ];
    if (g.water) list.push({ label: 'Sell the clean water', hint: 'parts +6', run: trade(() => g.water, () => { g.water = false; g.parts += 6; }, 'Sold.') });
    list.push({ label: 'Leave', primary: true, run: map });
    card({ bg: img(n.img), tag: 'Trader', title: n.name, text: n.text, list });
  }

  /* ---------- battle ---------- */
  function startFight(f, bg, won) {
    if (!g.taught) return card({
      bg: img(bg), tag: 'Your first fight', title: 'How we fight', stats: false,
      text: 'The battle starts paused. Choose a drone, tap the lane where you want it, then press Start. Pause whenever you need to think.',
      lines: [['BOGDAN', 'Scout beats Lancer. Lancer beats Gunship. Gunship beats Scout.'], ['BOGDAN', 'Pulse for a crowd. Shield when something heavy is coming.']],
      list: [{ label: 'Take me in', primary: true, run: () => { g.taught = true; save(); startFight(f, bg, won); } }]
    });
    const before = g.hull;
    clearTimers();
    window.sound.hush();
    closeSheet();
    screen.hidden = true;
    field.hidden = false;
    app.dataset.page = 'battle';
    g.fights++;
    save();
    const scale = 100 / MAXHULL;
    battle = window.startBattle(field, {
      chapter: f.level || 1, boss: !!f.boss, enemy: f.enemy, ship: 'Cruiser',
      hp: Math.max(1, Math.round(g.hull * scale)), maxHp: 100, hullScale: scale,
      attack: has('cannon') ? 2 : 0, armor: has('armor') ? 2 : 0, reactor: g.crew > 3 ? 1 : 0,
      crew: g.crew, morale: g.morale, seed: (g.seed + g.fights * 7919) >>> 0, easy: g.easy, storm: false,
      noFlee: !!(f.noFlee || f.boss), upgrades: [], bg: img(bg), motion: true,
      playerArt: D.ship.art, enemyArt: img(f.boss ? 'ship2' : 'ship3')
    }, r => {
      battle = null;
      field.hidden = true;
      screen.hidden = false;
      app.dataset.page = 'card';
      if (!r.won && !r.fled) {
        window.sfx('defeat');
        if (g.easy) return card({
          bg: img(bg), tag: 'Explorer', title: 'The ship is going down', text: 'Bogdan hauls her level at the last moment. There is one more chance at this fight.',
          list: [
            { label: 'Fight again', primary: true, run: () => { g.hull = before; startFight(f, bg, won); } },
            { label: 'End the expedition', run: () => lose('The cruiser breaks up over the delta.') }
          ]
        });
        return lose('The cruiser breaks up over the delta.');
      }
      g.hull = clamp(Math.round(r.hp / scale), 1, MAXHULL);
      if (r.won) window.sfx('victory');
      save();
      won(r.fled);
    });
  }

  function lose(text) {
    g.over = true;
    save();
    card({ bg: img('saltflats'), tag: 'Expedition lost', title: 'The desert keeps it', text, stats: false, list: [
      { label: 'New expedition', primary: true, run: ships }, { label: 'Main menu', run: title }] });
  }

  function victory(text) {
    g.over = true;
    g.won = true;
    save();
    window.sfx('victory');
    card({
      bg: img('gate'), tag: 'Sector 1 complete', title: 'The Giza Gate is open', text,
      lines: [['MIRA', 'There. The plateau.'], ['OLD MAN', 'You took the long way. So did they.']],
      list: [
        { label: 'Play Sector 1 again', primary: true, run: ships },
        { label: 'Main menu', hint: 'Sector 2, The Nile, is not built yet.', run: title }
      ]
    });
    screen.querySelector('h1').insertAdjacentHTML('afterend', '<p class="dim">Jumps ' + g.jumps + ' · Fights ' + g.fights + ' · Artifacts ' + g.artifacts.length + '/4</p>');
  }

  // reload lands on the same decision, never past it
  function resume() {
    window.sound.music(prefs.sound);
    if (!g) return title();
    if (!g.crossed) return crossing();
    if (g.pending) {
      const { arrive: id, choice, risk } = g.pending;
      const c = D.nodes[id].choices?.[choice];
      if (c && !g.done[id]) return engage(id, c, risk ? c.risk : c);
      return arrive(id);
    }
    map();
  }

  window.toTitle = () => {
    battle = null;
    field.hidden = true;
    field.innerHTML = '';
    screen.hidden = false;
    title();
  };

  document.addEventListener('keydown', e => {
    if (e.key === 'Escape' && !over.hidden) closeSheet();
  });
  window.addEventListener('resize', () => {
    if (portraitLayout() !== drawnTall && app.dataset.page === 'map' && over.hidden && !busy) map();
  });
  // a held Enter or Space must not run through one card after another
  document.addEventListener('keydown', e => {
    if (e.repeat && (e.key === 'Enter' || e.key === ' ') && e.target.closest?.('button')) e.preventDefault();
  }, true);
  // the first touch or key lets the browser start the music
  const unlock = () => { if (app.dataset.page !== 'film') window.sound.music(prefs.sound); };
  document.addEventListener('pointerdown', unlock, { once: true });
  document.addEventListener('keydown', unlock, { once: true });

  window.sound.enable(prefs.sound);
  title();
})();
