/* STARSEED v2 - flow: title > opening film > ship > world map crossing > Sector 1 map. */
;(() => {
  'use strict';
  const D = window.DATA, $ = s => document.querySelector(s);
  const app = $('#app'), screen = $('#screen'), over = $('#over'), note = $('#notice');
  const field = $('#battle'), dish = $('#signal'), scenery = $('#scenery');
  const SAVE = 'starseed2.save.v3', PREFS = 'starseed2.prefs';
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
  let flying = null, battle = null, puzzle = null, timers = [], busy = false, noteTimer = 0, shownAt = 0, drawnTall = false;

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
    flying?.destroy();
    flying = null;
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
      '<p><b>The map.</b> Four routes lead from the entry point to the Giza Gate. Each jump costs 1 fuel. You may cross between neighbouring routes, and you may turn back.</p>' +
      '<p><b>The radio alarm.</b> Nothing hunts you until you are through the entry point. After that, every mission that makes noise brings the hunters one step closer behind you. Fly back into them and you fight two or three times in a row, with no repairs.</p>' +
      '<p><b>Battle.</b> Battles start paused. Choose a drone, tap a lane to launch it, then press Start. Scout beats Lancer, Lancer beats Gunship, Gunship beats Scout. Pause at any time to give orders.</p>' +
      '<p><b>Crew and morale.</b> A bigger crew recharges battle energy faster. Higher morale makes your drones hit harder.</p>' +
      '<p><b>Damage stays.</b> Repair at traders, or patch the hull from the Ship button using parts.</p>');
  }

  function film() {
    show('film', null, '<div class="film"><video src="assets/video/opening.mp4" playsinline disablepictureinpicture></video>' +
      '<div class="filmbar"><button type="button" data-film="pause">Pause</button><button type="button" data-film="skip">Skip film</button></div></div>');
    window.sound.music(false);
    const video = screen.querySelector('video'), pause = screen.querySelector('[data-film=pause]');
    const done = () => { video.pause(); window.sound.music(prefs.sound); ships(); };
    const toggle = () => { if (video.paused) video.play().catch(() => {}); else video.pause(); };
    video.muted = !prefs.sound;
    video.onplay = () => { pause.textContent = 'Pause'; };
    video.onpause = () => { pause.textContent = 'Play'; };
    video.onended = done;
    video.onerror = () => say('The film could not be played here. Use Skip film.');
    video.onclick = pause.onclick = toggle;
    video.oncontextmenu = e => e.preventDefault();
    screen.querySelector('[data-film=skip]').onclick = done;
    pause.focus({ preventScroll: true });
    video.play().catch(() => { pause.textContent = 'Play'; });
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
      v: 2, easy: prefs.easy, node: 'm01', hull: D.ship.hull, fuel: D.ship.fuel - 1, parts: D.ship.parts, crew: 3, morale: 3,
      modules: [], artifacts: [], visited: { m01: true }, done: {}, log: ['Crossed from the hangar. One drum burned.'], talked: 0, scanned: false, cleared: {}, alarm: false, hunters: -1,
      water: false, reveal: false, skimmed: false, engineUsed: false, medUsed: false, tabletUsed: false,
      jumps: 0, discoveries: 0, fights: 0, seed: (Date.now() % 4294967295) >>> 0, pending: null, over: false, crossed: false
    };
    save();
    crossing();
  }

  /* ---------- world map ---------- */
  function crossing() {
    show('world', null, '');
    flying = window.flight(screen, D.crossing, () => { flying = null; g.crossed = true; save(); map(); });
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

  const ICONS = {
    menu: 'M4 6h16M4 12h16M4 18h11', fuel: 'M12 2C10 6 5 10 5 14a7 7 0 0 0 14 0c0-4-5-8-7-12z M8 14q0 3 3 4',
    crew: 'M5 21v-2a6 5 0 0 1 12 0v2M15 7a4 4 0 1 0-8 0 4 4 0 0 0 8 0M18 4q5 3 0 6m0 4q4 1 3 6', parts: 'M12 2l9 5v10l-9 5-9-5V7zM3 7l9 5 9-5M12 12v10M8 5l9 5',
    morale: 'M3 12l9-6 9 6M3 18l9-6 9 6', relic: 'M12 1l7 11-7 11-7-11zM12 6v12M2 7v10M22 7v10', ship: 'M12 2L2 20l10-5 10 5zM12 2v13M9 18l3 4 3-4',
    battle: 'M3 3l4 1 12 13-2 2L4 7zM14 20l6-6m-3 4 4 3M14 8l4-4 3-1-1 4-4 4M4 14l6 6m-3-3-4 4', trade: 'M3 9l2-5h14l2 5q-2 5-6 1-3 4-6 0-4 4-6-1zM5 12v8h14v-8M9 20v-5h6v5',
    rescue: 'M9 3h6v6h6v6h-6v6H9v-6H3V9h6z', salvage: 'M3 19L8 9l4 7 3-14 6 17zM4 21h16', boss: 'M2 5l6 5 4-8 4 8 6-5-4 13H6zM7 21h10M12 11v3',
    check: 'M4 12l5 5L20 6', gate: 'M4 21V8l8-5 8 5v13M9 21v-7h6v7', talk: 'M4 4h16v12H11l-5 4v-4H4zM8 10h.5m3.5 0h.5m3.5 0h.5',
    radio: 'M12 10v11M9 21h6M12 10a1.5 1.5 0 1 0 0-3 1.5 1.5 0 0 0 0 3M8 12q-3-3.500 0-7m8 0q3 3.500 0 7M5 15q-5-6.500 0-13m14 0q5 6.500 0 13',
    log: 'M4 4h14a2 2 0 0 1 2 2v15H6a2 2 0 0 1-2-2zM4 19q0-2 2-2h14M8 8h8M8 12h5', layers: 'M2 8l10-5 10 5-10 5zM2 12l10 5 10-5M2 16l10 5 10-5',
    info: 'M21 12a9 9 0 1 1-18 0 9 9 0 1 1 18 0M12 12v5m0-10v1'
  };
  const icon = k => '<svg aria-hidden="true" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.65" stroke-linecap="round" stroke-linejoin="round"><path d="' + ICONS[k] + '"/></svg>';
  const NODEICON = { m01: 'gate', gate: 'boss', a1: 'relic', a2: 'battle', a3: 'salvage', a4: 'radio', b1: 'trade', b2: 'rescue', b3: 'crew', b4: 'rescue', c1: 'battle', c2: 'battle', c3: 'trade', c4: 'battle', d1: 'relic', d2: 'radio', d3: 'relic', d4: 'relic' };

  function map() {
    if (!g || g.over) return title();
    save();
    const tall = portraitLayout();
    drawnTall = tall;
    const pos = id => {
      const [x, y] = D.layout[id];
      return tall ? [11 + y * 26, 100 - (x - 1) * 20] : [(x - 1) * 20, 6 + y * 29.3];
    };
    const near = neighbours(g.node), open = !!g.done.m01;
    const lines = D.edges.map(([a, b]) => {
      const [x1, y1] = pos(a), [x2, y2] = pos(b);
      const cls = open && (a === g.node || b === g.node) ? 'active' : (g.visited[a] && g.visited[b]) ? 'flown' : '';
      return '<line class="' + cls + '" x1="' + x1 + '" y1="' + y1 + '" x2="' + x2 + '" y2="' + y2 + '"/>';
    }).join('');
    const nodes = Object.keys(D.layout).map(id => {
      const n = D.nodes[id], [x, y] = pos(id), here = id === g.node, avail = open && near.includes(id);
      const cls = ['node', n.type, here ? 'here' : '', avail ? 'avail' : '', g.done[id] ? 'done' : '', hunted(id) ? 'hunted' : ''].join(' ');
      const mark = here ? (g.done[id] ? 'ship' : NODEICON[id]) : hunted(id) ? 'battle' : g.done[id] ? 'check' : NODEICON[id];
      return '<button type="button" class="' + cls + '" data-node="' + id + '" style="left:' + x + '%;top:' + y + '%" aria-label="' +
        esc(n.name + (here ? ', you are here' : '') + (hunted(id) ? ', hunters here' : '')) + '"><i>' + icon(mark) + '</i><span>' + n.name + '</span></button>';
    }).join('');
    const stat = (key, label, value, warn) => '<span class="' + (warn ? 'warn' : '') + '" title="' + label + '">' + icon(key) + '<em>' + label + '</em><b>' + value + '</b></span>';
    const hint = !open ? 'Open the entry point' : g.node === 'gate' ? 'Break through the Gate' :
      'Choose a stop <span>·</span> ' + (jumpFree() ? 'No fuel cost' : g.fuel > 0 ? 'Fuel -1' : 'Reserve burn, hull -6') + ' <span>·</span> Gate in ' + jumpsToGate();
    const alarm = !g.alarm ? 'Radio quiet' : g.hunters < 1 ? 'Radio alarm: the hunters are leaving the coast' : 'Radio alarm: the hunters are behind you';
    const tool = (key, glyph, label, used) => '<button type="button" class="outline" data-do="' + key + '"' + (used ? ' disabled' : '') + '>' + icon(glyph) + '<span>' + label + '</span></button>';
    show('map', img('saqqara'), '<section class="map">' +
      '<div class="mapHead"><div class="titlerow"><button type="button" class="round" data-do="menu" aria-label="Menu">' + icon('menu') + '</button>' +
      '<div><p class="eyebrow">Egypt · Sector 01 / 03</p><h2>Giza Approach</h2></div></div>' +
      '<div class="stats">' + stat('fuel', 'Fuel', g.fuel, g.fuel < 2) + stat('parts', 'Parts', g.parts) + stat('crew', 'Crew', g.crew) +
      stat('morale', 'Morale', g.morale, g.morale < 2) + stat('relic', 'Finds', g.artifacts.length) + '</div></div>' +
      '<div class="plot"><svg class="paths" width="100%" height="100%" viewBox="0 0 100 100" preserveAspectRatio="none">' + lines + '</svg>' + nodes + '</div>' +
      '<div class="mapHint"><p>' + hint + '</p><small class="' + (g.alarm ? 'alarm' : '') + '">' + alarm + '</small></div>' +
      '<div class="mapFooter"><div class="shipStrip"><img src="' + D.ship.art + '" alt=""><div><div class="between"><h3>Freight Cruiser</h3><small>' + g.hull + ' / ' + MAXHULL + '</small></div>' +
      '<div class="hpbar"><i style="width:' + (g.hull / MAXHULL * 100) + '%;background:' + (g.hull <= 10 ? 'var(--red)' : 'var(--b)') + '"></i></div></div></div>' +
      '<div class="navItems">' + tool('mira', 'talk', 'Mira') + tool('signal', 'radio', 'Signal', g.scanned) + tool('log', 'log', 'Log') + tool('kit', 'layers', 'Ship') + '</div></div></section>');
    screen.querySelectorAll('[data-node]').forEach(b => b.onclick = () => inspect(b.dataset.node));
    screen.querySelectorAll('[data-do]').forEach(b => b.onclick = () => {
      if (busy) return;
      window.sfx('tap');
      ({ menu, kit, mira, log: journal, signal: scan })[b.dataset.do]();
    });
  }

  function mira() {
    const line = !g.done.m01 ? 'That is their checkpoint. Whatever we do here, do it once.' :
      g.hull <= 10 ? 'She will not take much more. Find somewhere to patch her up.' :
      g.fuel <= 1 ? 'We are nearly dry. Do not turn back for anything.' :
      g.hunters >= 1 ? 'They are on our old track. Forward is the only direction I like.' :
      ['The disc is under the plateau. All four roads end at the same wall.', 'He keeps looking south. I have stopped asking him why.', 'You fly, I read. So far that is working.'][g.talked++ % 3];
    save();
    sheet('Mira', '<p class="quote">' + line + '</p>');
  }
  function journal() {
    sheet('Log', '<ol class="log">' + g.log.slice().reverse().map(x => '<li>' + x + '</li>').join('') + '</ol>');
  }
  function scan() {
    if (g.scanned) return;
    screen.hidden = true;
    dish.hidden = false;
    app.dataset.page = 'puzzle';
    puzzle = window.signalPuzzle(dish, {
      chapter: 1, seed: (g.seed % 9973) + 11, easy: g.easy, bg: img('dish'), motion: true, label: 'Bridge scanner',
      reward: 'parts +3 · fuel +1',
      winText: 'A cache marker answers under the static. Two minutes on the winch and it is aboard.',
      loseText: 'The signal folds into noise.'
    }, r => {
      puzzle?.destroy();
      puzzle = null;
      dish.innerHTML = '';
      dish.hidden = true;
      screen.hidden = false;
      app.dataset.page = 'map';
      if (r.aborted) return;
      g.scanned = true;
      if (r.won) { g.parts += 3; g.fuel++; g.log.push('Bridge scanner: found a cache. Parts +3, fuel +1.'); }
      else g.log.push('Bridge scanner: lost the signal.');
      map();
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
    say('Nothing more to do at ' + n.name + '.');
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
    const list = [
      { label: 'Patch the hull (+3)', hint: '1 part', disabled: g.parts < 1 || g.hull >= MAXHULL, run: () => { g.parts--; g.hull = Math.min(MAXHULL, g.hull + 3); save(); map(); kit(); } }
    ];
    if (owns('tablet') && !g.tabletUsed && g.alarm) list.push({ label: 'Call the storm', hint: 'Blinds the hunters, once', run: () => {
      g.tabletUsed = true; g.hunters = Math.max(0, g.hunters - 3); g.cleared = {}; save(); map(); window.sfx('thunder'); say('A wall of sand rises behind you. The hunters lose your trail.');
    } });
    if (D.nodes[g.node].shop && g.done[g.node]) list.push({ label: 'Trade here', run: () => trader(g.node) });
    list.push({ label: 'Close', primary: true, run: closeSheet });
    sheet('Ship', '<p>' + D.ship.name + ' · hull ' + g.hull + ' / ' + MAXHULL + ' · parts ' + g.parts + '</p><h3>Modules</h3><ul>' + (mods || '<li class="dim">None fitted.</li>') +
      '</ul><h3>Artifacts</h3><ul>' + (arts || '<li class="dim">Nothing recovered.</li>') + '</ul>' + (g.water ? '<p>Clean water aboard. A trader would buy it.</p>' : ''), list);
  }

  function inspect(id) {
    window.sfx('page');
    const n = D.nodes[id];
    if (id === g.node) return lookAround();
    const near = !!g.done.m01 && neighbours(g.node).includes(id);
    const kinds = { mission: 'Sector entry', fight: 'Combat likely', trader: 'Trader', artifact: 'Something buried', event: 'Unknown business', boss: 'Commander' };
    const route = /^[a-d]\d/.test(id) ? D.routes[id[0].toUpperCase()] + ' · ' : '';
    let body = '<p class="tag">' + route + kinds[n.type] + '</p>';
    body += '<p>' + (known(id) || n.type === 'mission' || n.type === 'boss' ? n.text : 'Too far to make out. Land to learn more.') + '</p>';
    if (known(id) && !g.done[id] && n.choices?.length) body += '<ul>' + n.choices.map(c => '<li>' + c.label + (owns('shard') && c.gain ? ' <span class="dim">(' + describe(c.gain) + (c.risk ? ', ' + Math.round(c.risk.p * 100) + '% trouble' : '') + ')</span>' : '') + '</li>').join('') + '</ul>';
    if (hunted(id)) body += '<p class="danger">Hunters hold this place. Expect ' + gauntletSize(id) + ' fights in a row, with no repairs between them.</p>';
    if (!near) return sheet(n.name, body + '<p class="dim">' + (g.done.m01 ? 'Out of range. Fly there one stop at a time.' : 'Get through the entry point first.') + '</p>');
    const free = jumpFree();
    const cost = free ? 'No fuel cost' : g.fuel > 0 ? 'Fuel -1' : 'No fuel: burn the reserve, hull -6';
    sheet(n.name, body, [
      { label: 'Fly there', hint: cost, primary: true, disabled: !free && g.fuel < 1 && g.hull <= 6, run: () => travel(id) },
      { label: 'Cancel', run: closeSheet },
      ...(!free && g.fuel < 1 && g.hull <= 6 ? [{ label: 'Abandon the expedition', hint: 'Stranded: no fuel and no reserve.', run: () => lose('The tanks are dry and the reserve would tear the hull apart. The desert keeps the cruiser.') }] : [])
    ]);
  }

  function travel(id) {
    if (busy || !g.done.m01 || !neighbours(g.node).includes(id)) return;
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
    card({ bg: img(n.img), tag: id === 'gate' ? 'Commander' : id === 'm01' ? 'Sector entry · The Corridor' : D.routes[id[0].toUpperCase()], title: n.name, text: n.text, lines: n.lines, list });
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
    const hull = g.hull;
    const fight = () => startFight(outcome.fight, D.nodes[id].img, fled => {
      const lost = Math.max(0, hull - g.hull);
      if (fled) return finish(id, c, 'You break off with the hull intact enough to fly, and nothing to show for it.', {}, lost, true);
      finish(id, c, outcome.text, outcome.gain || {}, lost);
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

  // what the job cost and brought, for the result screen
  function ledger(c, gain, battle) {
    const chips = [], add = (kind, label) => chips.push('<li class="' + kind + '">' + label + '</li>');
    const names = { hull: 'Hull', fuel: 'Fuel', parts: 'Parts', morale: 'Morale', crew: 'Crew' };
    Object.entries(c.cost || {}).forEach(([k, v]) => add('paid', names[k] + ' -' + v));
    if (battle > 0) add('bad', 'Battle damage: hull -' + battle);
    let good = false, bad = false;
    for (const [k, v] of Object.entries(gain)) {
      if (names[k]) {
        add(v < 0 ? 'bad' : 'good', names[k] + (v < 0 ? ' ' : ' +') + v);
        if (v < 0) bad = true; else good = true;
      } else if (k === 'artifact') { add('find', 'Artifact: ' + D.artifacts[v].name); good = true; }
      else if (k === 'module') { add('find', 'Module: ' + D.modules[v].name); good = true; }
      else if (k === 'water') { add('good', 'Clean water aboard'); good = true; }
      else if (k === 'reveal') { add('good', 'Route ahead revealed'); good = true; }
      else if (k === 'alert') { add('bad', 'You were heard'); bad = true; }
    }
    return { mood: bad ? 'hurt' : good ? 'won' : 'calm', html: chips.length ? '<ul class="ledger">' + chips.join('') + '</ul>' : '' };
  }

  function finish(id, c, text, gain, battle = 0, fled = false) {
    const before = g.crew;
    const notes = apply(gain);
    const radio = complete(id, c, gain);
    g.log.push(D.nodes[id].name + ': ' + c.label + '.');
    save();
    if (id === 'gate') {
      g.talk = { id, title: window.TALK.gate.title, lines: window.TALK.gate.lines, at: 0 };
      g.gateText = text;
      save();
      return talk(() => victory(g.gateText));
    }
    if (radio) window.sfx(id === 'm01' ? 'alarm' : 'signal');
    // the medic kit can turn a lost crew member back into nobody lost
    const shown = gain.crew < 0 && g.crew === before ? { ...gain, crew: undefined } : gain;
    if (shown.crew === undefined) delete shown.crew;
    const picked = (D.nodes[id].choices || []).indexOf(c);
    const risked = picked >= 0 && c.risk && text === c.risk.text;
    const key = fled ? 'fled' : id === 'd2' ? (picked === 1 ? 'd2.1' : gain.alert ? 'd2.lost' : 'd2.won') : id + '.' + picked + (risked ? '!' : '');
    g.talk = compose(id, key);
    save();
    result(id, c, text, ledger(c, shown, battle), radio, notes, fled);
  }

  const BACKDROPS = { won: ['result_ramp', 'result_river'], hurt: ['result_damaged', 'result_hull'], calm: ['result_river', 'result_ramp'] };

  /* ---------- between the jobs ---------- */
  // puts together what the crew says about this stop; the Old Man speaks only when something stirs him
  function compose(id, key) {
    const scene = window.TALK.scenes[key];
    g.told = g.told || {};
    if (!scene || g.told[id]) return null;
    g.told[id] = true;
    g.om = g.om || 0;
    const stir = window.TALK.trigger[key], own = window.TALK.special[key];
    let extra = [];
    if (g.om < 3 && (own || stir)) {
      extra = own || window.TALK.old[stir][g.om];
      g.om++;
    }
    return { id, title: scene.title, lines: scene.lines.concat(extra), at: 0 };
  }

  const FACES = { BOGDAN: 'bogdan_close', MIRA: 'mira', 'OLD MAN': 'oldman' };
  function talk(then) {
    const t = g.talk;
    if (!t) return then();
    const [who, line] = t.lines[t.at], last = t.at === t.lines.length - 1;
    const after = t.id === 'gate';
    // action lines keep the last face on screen
    let face = who;
    for (let i = t.at; !face && i >= 0; i--) face = t.lines[i][0];
    const art = FACES[face];
    const leave = () => { g.talk = null; save(); then(); };
    const list = [{ label: last ? (after ? 'Continue' : 'Back to the map') : 'Next', primary: true, run: () => { if (last) return leave(); t.at++; save(); talk(then); } }];
    if (!last) list.push({ label: 'Skip', run: leave });
    show('talk', art ? null : img(after ? 'gate' : D.nodes[t.id].img),
      (art ? '<img class="portrait ' + art + '" src="' + img(art) + '" alt="">' : '') +
      '<article class="talk"><p class="tag">' + (after ? 'After the Gate' : 'Between jobs · ' + D.nodes[t.id].name) + '</p><h1>' + t.title + '</h1>' +
      (who ? '<p class="who">' + who + '</p><p class="said">' + line + '</p>' : '<p class="did">' + line + '</p>') +
      hud() + buttons(list) + '</article>');
    bind(screen, list);
    screen.querySelector('.choice.primary').focus({ preventScroll: true });
  }

  function result(id, c, text, led, radio, notes, fled) {
    const mood = fled || battleHurt(led) ? 'hurt' : led.mood;
    const head = { won: 'Job done', hurt: fled ? 'Broke off' : 'It cost you', calm: 'Moved on' }[mood];
    const relief = /fall back|Bell hums/.test(radio);
    // the stop's own darkened picture and the four paintings take turns
    const own = g.log.length % 2 === 0, pool = BACKDROPS[mood];
    let art = pool[(g.log.length >> 1) % pool.length];
    if (art === g.lastArt) art = pool[((g.log.length >> 1) + 1) % pool.length];
    if (!own) g.lastArt = art;
    save();
    card({
      bg: img(own ? D.nodes[id].img : art), tag: head + ' · ' + D.nodes[id].name, title: c.label, text, stats: false,
      list: [{ label: g.talk ? 'Continue' : 'Back to the map', primary: true, run: () => talk(map) }]
    });
    if (!own) {
      app.dataset.page = 'result';
      app.dataset.art = art;
    }
    const box = screen.querySelector('.card');
    box.classList.add('outcome', mood);
    box.querySelector('.choices').insertAdjacentHTML('beforebegin', led.html +
      notes.map(n => '<p class="note">' + n + '</p>').join('') +
      (radio ? '<p class="radioline' + (relief ? ' relief' : '') + '"><b>Radio</b>' + radio + '</p>' : '') + hud());
  }
  // a fight that was won but left holes is still shown as a cost
  const battleHurt = led => led.html.includes('Battle damage');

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
    list.push({ label: 'Leave', primary: true, run: () => { g.talk = g.talk || compose(id, id); save(); talk(map); } });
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
    if (g.talk) return talk(g.talk.id === 'gate' ? () => victory(g.gateText) : map);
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
