// STARSEED • The fifth orbit. Four variations on the same five notes.
(() => {
  'use strict';
  const W = window, D = document;
  let ctx, master, hall, echoes, fx, voice, noise, wave, musicOut, fxOut, underscoring;
  let scene = 'menu', wanted = false, bus, timer = null, suspendTimer;
  let step = 0, next = 0, seed = 9241, chapter = 0;
  let musicLevel = .72, fxLevel = .82, arrival = true, unavailable = false;
  const bookmarks = Object.create(null);
  const recent = Object.create(null);
  const random = () => ((seed = (Math.imul(seed, 1664525) + 1013904223) >>> 0) / 4294967296);
  const hz = n => 440 * 2 ** ((n - 69) / 12);
  const g = (to, level = 1) => {
    const a = ctx.createGain();
    a.gain.value = level;
    if (to) a.connect(to);
    return a;
  };
  function filter(type, cutoff, q = .65) {
    const b = ctx.createBiquadFilter();
    b.type = type;
    b.frequency.value = cutoff;
    b.Q.value = q;
    return b;
  }
  function send(from, to, level) { from.connect(g(to, level)); }
  function mix(to, wet, echo = 0, vol = 1) {
    const b = g(to, vol);
    if (wet) send(b, hall, wet);
    if (echo) send(b, echoes, echo);
    return b;
  }
  function shape(partials) {
    return ctx.createPeriodicWave(new Float32Array(partials.length + 1), new Float32Array([0, ...partials]));
  }
  function init() {
    const AC = W.AudioContext || W.webkitAudioContext;
    if (!AC) return false;
    ctx = new AC();
    const sr = ctx.sampleRate;
    const limit = ctx.createDynamicsCompressor();
    limit.threshold.value = -15;
    limit.knee.value = 9;
    limit.ratio.value = 5;
    limit.attack.value = .004;
    limit.release.value = .23;
    limit.connect(ctx.destination);
    master = g(limit, 0);
    // Independent output paths include all reflections, so zero really means silent.
    musicOut = g(master, musicLevel);
    fxOut = g(master, fxLevel);
    underscoring = g(musicOut);
    // One damped stereo room. Early reflections precede the diffuse tail.
    hall = ctx.createConvolver();
    const ir = ctx.createBuffer(2, Math.ceil(sr * 1.96), sr);
    for (let ch = 0; ch < 2; ch++) {
      const data = ir.getChannelData(ch);
      let z = 0;
      for (let i = Math.floor(sr * .034); i < data.length; i++) {
        z = z * .72 + .28 * (random() * 2 - 1);
        data[i] = z * (1 - i / data.length) ** 3.1;
      }
      [.021, .039, .053, .081, .107].forEach((sec, j) => {
        data[Math.round(sr * (sec + .0027 * ch * (j % 2 ? -1 : 1)))] += (j % 2 ? -1 : 1) * (1.8 - j * .24);
      });
    }
    hall.buffer = ir;
    const high = filter('highpass', 135);
    hall.connect(high); high.connect(underscoring);
    echoes = ctx.createDelay(1);
    echoes.delayTime.value = .584;
    const dark = filter('lowpass', 1980);
    echoes.connect(dark); dark.connect(underscoring);
    send(dark, echoes, .285);
    send(dark, hall, .45);
    // Short, dark echoes keep UI sounds distinct from the wider musical space.
    fx = g(fxOut);
    voice = g(fxOut);
    const room = filter('lowpass', 2060, .5);
    send(fx, room, .1);
    send(voice, room, .32);
    for (const [ms, pan, gain] of [[79,-.54,.79],[151,.58,.59],[248,-.22,.34]]) {
      const d = ctx.createDelay(1);
      d.delayTime.value = ms/1000;
      room.connect(d);
      const output = ctx.createStereoPanner ? ctx.createStereoPanner() : ctx.createGain();
      if (output.pan) output.pan.value = pan;
      d.connect(output);
      send(output, fxOut, gain);
      if (ms === 248) send(output, room, .24);
    }
    noise = ctx.createBuffer(1, Math.ceil(sr * 3.2), sr);
    const data = noise.getChannelData(0);
    for (let i = 0; i < data.length; i++) data[i] = random() * 2 - 1;
    wave = {
      veil: shape([1, .28, .165, .12, .09, .034, .036, .015, .008, .005]),
      gold: shape([1, .20, .054, .074, .025, .01]),
      wire: shape([1, .38, .24, .092, .085, .063, .041, .03, .014, .008, .01]),
      reed: shape([1, .058, .29, .03, .048, .016, .008]),
      low: shape([1, .40, .17, .056, .014]),
      brass: shape([1, .67, .28, .22, .17, .044, .032]),
      choir: shape([1, .14, .55, .38, .041, .032, .023, .009, .007]),
      glass: shape([1, .024, .012, .115, .003, .035])
    };
    ctx.onstatechange = () => {
      if (ctx.state === 'running' && wanted && !D.hidden) schedule();
    };
    return true;
  }
  function envelope(to, t, level, rise, length, pan, hold = 0) {
    let dest = to;
    if (pan && ctx.createStereoPanner) {
      dest = ctx.createStereoPanner();
      dest.pan.value = pan;
      dest.connect(to);
    }
    const e = g(dest, 0), p = e.gain;
    p.setValueAtTime(0, t);
    p.linearRampToValueAtTime(level, t + rise);
    if (hold > rise) p.linearRampToValueAtTime(level * .76, t + hold);
    p.exponentialRampToValueAtTime(.00001, t + length);
    return e;
  }
  // Pitch slides are expressed in Hz. Attacks and release tails are audio-clock based.
  function tone(to, t, timbre, freq, level, length, rise = .008, pan = 0, end = freq, glide = length, hold = 0) {
    const o = ctx.createOscillator();
    if (wave[timbre]) o.setPeriodicWave(wave[timbre]);
    else o.type = timbre;
    o.frequency.setValueAtTime(freq, t);
    if (end !== freq) o.frequency.exponentialRampToValueAtTime(end, t + glide);
    o.connect(envelope(to, t, level, rise, length, pan, hold));
    o.start(t); o.stop(t + length + .01);
  }
  function air(to, t, type, from, toHz, level, length, attack = .007, pan = 0, q = .73) {
    const src = ctx.createBufferSource(), f = filter(type, from, q);
    src.buffer = noise;
    src.loop = true;
    f.frequency.setValueAtTime(from, t);
    f.frequency.exponentialRampToValueAtTime(toHz, t + length);
    src.connect(f);
    f.connect(envelope(to, t, level, attack, length, pan));
    src.start(t, random() * 2.8); src.stop(t + length + .01);
  }
  function bell(to, t, midi, vol, dur, pan = 0) {
    const f = hz(midi);
    tone(to, t, 'gold', f, vol, dur, .021, pan);
    tone(to, t + .004, 'sine', f * 2.008, vol * .265, dur * .62, .008, -pan);
    tone(to, t + .009, 'sine', f * 3.965, vol * .077, dur * .28, .011, pan);
  }
  function drum(to, t, f, vol, pan = 0) {
    tone(to, t, 'low', f * 2.33, vol, .78, .006, pan, f, .072);
    tone(to, t, 'sine', f * 1.062, vol * .54, 1.05, .04, pan, f * .84, .7);
    air(to, t, 'lowpass', 1400, 110, vol * .68, .32, .004, pan);
  }
  // Each harmony is bass + three upper voices. Compact voicings leave the sub clear.
  const chords = {
    d:[38,53,57,64], b:[34,53,57,62], f:[41,53,57,60], c:[36,52,55,62],
    g:[31,53,58,62], a:[33,52,55,61], e:[39,51,55,62], s:[33,52,57,62],
    h:[38,54,57,64], v:[36,53,57,62], j:[34,53,57,60], p:[38,51,57,62]
  };
  // One letter per bar. Quieter modes let the harmony breathe for two bars.
  const music = {
    menu:  [70, 'ddbbffccggddbbss'],
    map:   [78, 'ddvvbbccffccggss'],
    story: [66, 'bbddggssddccjjss'],
    battle:[94, 'ddbcddgaddfcgbsa'],
    boss:  [101,'dpedbgeddpedgbsa'],
    end:   [70, 'bbffccddggbbsshh']
  };
  // All scores share a melodic contour. Each chapter changes the tonic, meter
  // accents, instrumentation and chord movement without loading an audio file.
  const places = [
    {key:0,  bpm:0,  timbre:'veil',  notes:[45,50,57,60], bass:[0,3,6,8,11,14],
      map:'ddvvbbccffccggss', story:'bbddggssddccjjss', battle:'ddbcddgaddfcgbsa', boss:'ddbcdpgaddbcgbsa'},
    {key:-2, bpm:5,  timbre:'reed',  notes:[50,57,62,64,65], bass:[0,3,5,7,10,12,14],
      map:'ggbbddssggddffcc', story:'ggddbbssffvvggss', battle:'ggbdggsaddcfgbca', boss:'ggpedbsaggdpgeaa'},
    {key:3,  bpm:-5, timbre:'glass', notes:[69,74,81,76], bass:[0,4,6,8,12,14],
      map:'jjffvvddbbccddss', story:'vvddjjssbbffddss', battle:'bbcvddfgbbcvgdsa', boss:'bbejddgabbecgpaa'},
    {key:-3, bpm:2,  timbre:'choir', notes:[57,51,50,45], bass:[0,2,5,8,10,13,14],
      map:'ddppeeggddbbssaa', story:'ppddeessggbbppdd', battle:'dpbedpgaddcegbsa', boss:'dpedbgeddpedgbsa'}
  ];
  const place = () => places[scene === 'menu' ? 0 : chapter];
  const tempo = () => music[scene][0] + (scene === 'menu' || scene === 'end' ? 0 : place().bpm);
  const note = midi => hz(midi + place().key);

  function entrance(t) {
    const {notes, timbre, key} = place();
    const first = note(notes[0] - (chapter === 2 ? 24 : 12));
    tone(bus.pad,t,'low',first,.075,3.2,.27,0,first*.996,2.4,1.48);
    notes.forEach((pitch,i)=>{
      const at = t + [.06,.51,.76,1.32,1.7][i], pan = (i%2 ? 1 : -1)*.31;
      const f = hz(pitch+key);
      tone(bus.lead,at,timbre,f*.996,.078 - i*.008,2.9,.09,pan,f,.16,.29);
      if (i === 0 || i === notes.length-1) {
        tone(bus.lead,at+.08,'sine',f*1.5,.019,3.7,.46,-pan,f*1.498,1.9);
      }
    });
  }

  // No full-length noise loops. Leave quiet gaps between identifiable landmarks.
  function ambience(t, span, bar, cycle, fighting, story) {
    if (scene === 'menu' || scene === 'end') return;
    const out = bus.ambient;
    const level = fighting ? .44 : story ? .78 : 1;
    const sway = Math.sin(bar*.91 + cycle) * .6;
    const opening = bar === 0 || bar === 8;
    const f = note(38);
    if (chapter === 0) {
      // Dust washing over the old hull and a distant two-note ship's horn.
      air(out,t,'bandpass',520,160,.063*level,span*1.8,span*.74,sway,.82);
      if (opening && !fighting) {
        tone(out,t+.23,'brass',f*1.51,.045*level,5.3,.93,-.49,f*1.497,1.4,2.48);
        tone(out,t+.75,'reed',f*2.006,.026*level,4.5,.91,-.24,f*1.995,2.3,1.79);
      } else if (bar%4 === 2) {
        const at=t+span*.32;
        tone(out,at,'wire',f*1.99,.023*level,.97,.01,sway,f*1.91,.38);
        tone(out,at+.09,'sine',f*4.12,.013*level,1.31,.02,sway);
      }
    } else if (chapter === 1) {
      // Leaves, rain moving through the canopy, and a distant roll.
      air(out,t,'bandpass',790,1760,.043*level,span*1.7,span*.65,-sway,.9);
      if (!fighting) for (let i=0;i<4;i++) {
        const at = t + span * (i + random()) * .21;
        air(out,at,'bandpass',2100+random()*900,705,.026*level,.19,.009,random()*1.4-.7,1.5);
      }
      if (opening || bar === 6) {
        air(out,t+.32,'lowpass',440,60,.19*level,span*1.12,.72,-.34);
        tone(out,t+.48,'low',66,.061*level,3.38,.31,.29,38,1.27);
      }
    } else if (chapter === 2) {
      // Glacial wind and delicate, detuned crystal resonances.
      air(out,t,'bandpass',470,1090,.065*level,span*1.83,span*.58,sway,2.3);
      const at=t+span*.27, pitch=note([62,69,76,64][(bar/2 + cycle) & 3]);
      tone(out,at,'glass',pitch,.024*level,3.6,.55,.62,pitch*.996,2.9);
      tone(out,at+.13,'sine',pitch*1.004,.019*level,3.2,.67,-.58);
      if (!fighting && bar%4 !== 0) air(out,at+.29,'bandpass',3780,320,.045,.37,.004,-.45,1.7);
    } else {
      // Each reflection answers its twin from the opposite side.
      const pan=bar%4===0 ? -.55 : .55;
      tone(out,t,'choir',f*2,.041*level,span*1.22,span*.42,pan,f*2.018,span);
      tone(out,t+.22,'choir',f*2.018,.032*level,span*1.24,span*.55,-pan,f*2,span);
      if (!fighting) for (let i=0;i<2;i++) {
        const at=t+span*.43+i*.34;
        tone(out,at,'low',82,.076*level,.89,.034,pan*.4,42,.25);
        air(out,at,'lowpass',660,84,.11*level,.59,.03,pan*.4);
      }
    }
  }
  // The five-note call (A D E F E) returns in fragments, with a different answer each cycle.
  const calls = [
    [[0,69,1],[6,74,.9],[12,76,.63],[16,77,.86],[26,76,.53]],
    [[2,74,.92],[8,69,.65],[16,65,1],[22,69,.66],[26,72,.4]],
    [[0,69,1],[6,72,.75],[14,77,.92],[24,76,.55]],
    [[4,67,.74],[10,69,.7],[16,72,.83],[28,67,.44]],
    [[0,70,.86],[4,69,.58],[12,65,.81],[20,62,.74]],
    [[0,62,1],[6,69,.92],[16,74,.78],[22,76,.46],[26,77,.44]],
    [[0,77,.92],[8,74,.75],[18,69,.64],[28,65,.62]],
    [[2,64,.65],[10,69,.84],[18,74,.9],[26,69,.62]]
  ];
  const sequence = [0, 1, 2, 1, 3, 2, 0, 1, 2, 3, 1, 2, 0, 1, 3, 2];

  function tick(t, n, unit) {
    const setting = place(), score = setting[scene] || music[scene][1];
    const bar = (n >> 4) % 16, i = n % 16, phrase = n % 32, cycle = n >> 8;
    const letter = score[bar], c = chords[letter].map(p => p + setting.key);
    const boss = scene === 'boss', fighting = boss || scene === 'battle';
    const story = scene === 'story', map = scene === 'map';
    const {pad, lead, pulse} = bus;
    const downbeat = i === 0;
    if (downbeat) {
      if (!(bar % 2)) ambience(t,32*unit,bar,cycle,fighting,story);
      const beats = !fighting && !(bar % 2) && score[bar + 1] === letter ? 32 : 16;
      if (fighting || !(bar % 2) || score[bar - 1] !== letter) {
        const span = beats * unit;
        const root = hz(c[0]);
        tone(pad, t, 'low', root, fighting ? .071 : .092, span + 1.45, fighting ? .14 : .74, 0, root * .997, span, span * .87);
        if (!fighting) tone(pad, t, 'sine', root * 1.5, .039, span + 1.9, 1.17, .04, root * 1.5015, span, span * .67);
        for (let k = 1; k < 4; ++k) {
          const f = hz(c[k]), level = (fighting ? .031 : .044) * (1 - k * .056);
          const pan = [-.5, .14, .58][k - 1], drift = 1.0016 + random() * .002;
          tone(pad, t, fighting ? 'veil' : setting.timbre, f, level, span + 2.7, fighting ? .23 : .93 + .23 * k, pan, f / drift, span, span * .81);
          tone(pad, t, 'gold', f * drift, level * .83, span + 2.9, fighting ? .42 : 1.43 + .3 * k, -pan, f * 1.0009, span, span * .87);
        }
        if (!fighting && (bar + cycle) % 4 === 0) {
          air(pad, t, 'bandpass', 385, 2310, .043, span + 2, span * .65, -.42, .84);
          tone(lead, t + .13, 'sine', root * 6.02, .023, span + 2.5, span * .63, .43, root * 6, span);
        }
        if (boss && [0, 4, 8, 12].includes(bar)) {
          tone(pad, t, 'wire', root * 1.981, .072, span * 1.25, .37, -.18, root * 2, .7, span * .55);
          tone(pad, t, 'reed', root * 3.02, .049, span * 1.35, .46, .28, root * 3, .96, span * .48);
        }
      }
    }
    if (fighting) {
      const accent = i === 0 || i === 8 || (boss && i === 6);
      const rest = bar === 7 || bar === 15;
      if (setting.bass.includes(i) || (boss && i % 2 === 0)) {
        const f = hz(c[0] + (i === 11 || (i === 6 && bar % 2) ? 7 : 12));
        tone(pulse, t, 'wire', f, accent ? .072 : .043, unit * 3.16, .013, .12 * Math.sin(i));
      }
      if (i === 0 || (!rest && i === 8) || (bar % 2 && i === 11) || (boss && i === 6)) {
        drum(pulse, t, i === 0 ? 52 : 71, i === 0 ? .215 : .129, i === 11 ? -.29 : .01);
      }
      if ((i === 4 && boss) || i === 12) {
        air(pulse, t, 'bandpass', 1950, 340, .121, .54, .008, -.23);
        tone(pulse, t, 'sine', 187, .069, .27, .005, -.22, 117, .2);
      }
      if (i % 4 === 2 || (boss && i % 2 === 1)) {
        air(pulse, t + random() * .009, 'bandpass', 5500, 2950, i % 4 === 2 ? .031 : .016, .143, .005, Math.sin(i) * .5, 1);
      }
      if (rest && i === 8) air(pad, t, 'bandpass', 320, 3190, .083, 8.7 * unit, 7.85 * unit, .2);
      if (i === 0 && bar % 2 === 0 || (i === 10 && bar % 4 === 0)) {
        bell(lead, t, i ? c[2] + 12 : c[3] + 12, .044, 2.71, i ? .33 : -.21);
      }
      if (bar % 4 >= 2 && i % 2 === 0) {
        const k = sequence[(i / 2 + 3 * bar + cycle) % 16];
        tone(lead, t, 'gold', hz(c[k] + (k ? 0 : 24)), .032, .56, .017, Math.sin(i) * .45);
      }
    } else {
      const slot = bar >> 1;
      const call = calls[slot].find(p => p[0] === phrase);
      if (call && !(story && (slot % 2 || phrase > 17)) && !(cycle % 2 && [3, 6].includes(slot))) {
        let pitch = call[1] + setting.key;
        if ((map || story || cycle % 2) && phrase > 0) pitch = c[1 + (step + cycle) % 3] + 12;
        if (scene === 'end' && slot === 7) pitch = [69, 74, 76, 78][[2,10,18,26].indexOf(phrase)] + setting.key;
        const vol = (story ? .046 : map ? .055 : .075) * call[2];
        const pan = .31 * Math.sin(phrase + slot);
        bell(lead, t, pitch, vol, 3.61, pan);
        if (phrase < 5) tone(lead, t + .02, 'reed', hz(pitch - 12) * .998, vol * .48, 4.43, .49, -pan);
      }
      if ((map && i % 4 === 2) || (!story && bar >= 4 && i === 14 && bar < 14)) {
        const k = sequence[(i / 4 | 0) + bar * 4 + cycle & 15];
        const pitch = c[k] + (k ? 0 : 24);
        tone(lead, t + .008, 'gold', hz(pitch), map ? .032 : .021, 1.14, .017, .37 * Math.cos(i));
      }
      if (map && (i === 0 || i === 10 && bar % 2)) drum(pulse, t, 58, .085);
      if (map && i === 6) air(pulse, t, 'bandpass', 3800, 1710, .026, .3, .013, .36);
      if ((map || story) && (bar + cycle) % 4 === 2 && i === 8) {
        // A low countermelody. Some answers are deliberately left unresolved.
        const f = hz(c[1 + ((bar/2 + cycle) & 1)]);
        tone(lead,t,setting.timbre,f,.034,unit*21,.61,-.47,f*1.003,unit*16,unit*10);
        if (cycle%2 || bar === 6) tone(lead,t+unit*6,'reed',hz(c[3]),.024,unit*14,.42,.32);
      }
    }
  }
  function fade(param, target, t, duration) {
    if (param.cancelAndHoldAtTime) {
      param.cancelAndHoldAtTime(t);
      param.linearRampToValueAtTime(target,t+duration);
      return;
    }
    param.cancelScheduledValues(t);
    param.setValueAtTime(param.value, t);
    param.linearRampToValueAtTime(target, t + duration);
  }
  const bookmark = () => chapter + '/' + scene;
  function remember() {
    if (bus && (scene === 'story' || scene === 'map')) {
      bookmarks[bookmark()] = Math.ceil(step/32) * 32;
    }
  }
  function dismiss() {
    if (!bus) return;
    const old = Object.values(bus);
    const active = ctx.state === 'running' && !D.hidden && wanted;
    bus = null;
    const disconnect = () => old.forEach(b => b.disconnect());
    if (!active) return disconnect();
    old.forEach(b=>fade(b.gain,0,ctx.currentTime,.68));
    setTimeout(disconnect,980);
  }
  function transition() {
    const t = ctx.currentTime;
    dismiss();
    if (ctx.state !== 'running' || !wanted || D.hidden) return;
    const quiet = scene === 'story' ? .76 : scene === 'map' ? .9 : 1;
    bus = {
      pad:mix(underscoring, .82, 0, 0), lead:mix(underscoring, .75, .193, 0),
      pulse:mix(underscoring, .28, 0, 0), ambient:mix(underscoring,.85,.093,0)
    };
    fade(bus.pad.gain, quiet, t, .76);
    fade(bus.lead.gain, quiet, t, .23);
    fade(bus.pulse.gain, .86, t, .17);
    fade(bus.ambient.gain, .9, t, .66);
    step = bookmarks[bookmark()] || 0;
    next = t + .032;
    if (arrival && (scene === 'map' || scene === 'story')) {
      entrance(next);
      arrival = false;
    }
  }
  function schedule() {
    clearTimeout(timer);
    if (!ctx || !wanted || D.hidden || ctx.state !== 'running') return;
    if (!bus) transition();
    const unit = 15 / tempo(), t = ctx.currentTime;
    if (next < t - .06) next = t + .018;
    while (next < t + .132) {
      tick(next, step, unit);
      step++;
      next += unit;
    }
    timer = setTimeout(schedule, 48);
  }
  function mode(name) {
    if (!Object.prototype.hasOwnProperty.call(music, name) || scene === name) return;
    remember();
    scene = name;
    if (scene === 'menu') arrival = true;
    if (ctx) { transition(); schedule(); }
  }
  function region(index) {
    if (!Number.isInteger(index) || index < 0 || index > 3 || chapter === index) return;
    remember();
    chapter = index;
    arrival = true;
    // A region often changes in the same input event as the scene. Coalesce
    // these two changes so the new entrance is heard in the destination.
    if (ctx && scene !== 'menu') {
      const from = bus;
      Promise.resolve().then(() => {
        if (bus === from && chapter === index && scene !== 'menu') { transition(); schedule(); }
      });
    }
  }
  function levels(m, f) {
    const clamp = (n,old) => Number.isFinite(n) ? Math.min(1,Math.max(0,n)) : old;
    musicLevel = clamp(m,musicLevel);
    fxLevel = clamp(f,fxLevel);
    if (!ctx) return;
    fade(musicOut.gain,musicLevel,ctx.currentTime,.046);
    fade(fxOut.gain,fxLevel,ctx.currentTime,.046);
  }
  function update() {
    clearTimeout(suspendTimer);
    if (!ctx) return;
    if (!wanted || D.hidden) {
      clearTimeout(timer);
      fade(master.gain, 0, ctx.currentTime, .045);
      const sleep = () => {
        if ((!wanted || D.hidden) && ctx.state === 'running' && ctx.suspend) {
          try { Promise.resolve(ctx.suspend()).catch(() => {}); } catch (_) {}
        }
      };
      if (D.hidden) sleep(); else suspendTimer = setTimeout(sleep, 69);
      return;
    }
    if (ctx.state !== 'running' && ctx.resume) {
      try { Promise.resolve(ctx.resume()).then(schedule).catch(() => {}); } catch (_) {}
    }
    fade(master.gain, .85, ctx.currentTime, .118);
    schedule();
  }
  function enable(on) {
    const active = !!on;
    if (unavailable) return;
    if (active === wanted && (!active || ctx && ctx.state === 'running')) return;
    try {
      if (active && !ctx && !init()) return;
      wanted = active;
      update();
    } catch (_) {
      // Some embedded browsers expose AudioContext but deny construction
      // or parts of the graph. A partially built context must never be used.
      wanted = false; unavailable = true;
      const broken = ctx;
      ctx = bus = null;
      clearTimeout(timer);
      if (broken) {
        broken.onstatechange = null;
        try { if (broken.close) Promise.resolve(broken.close()).catch(() => {}); } catch (_) {}
      }
    }
  }
  D.addEventListener('visibilitychange', update);
  function wake() {
    if (ctx && wanted && ctx.state !== 'running' && !D.hidden) update();
  }
  W.addEventListener('pageshow', wake);
  D.addEventListener('pointerdown', wake, {capture:true, passive:true});
  D.addEventListener('keydown', wake, true);
  const cooldown = {hover:.134, tap:.064, hit:.095, shoot:.116, blast:.245, alert:.68, thunder:1.07, charge:.52, deploy:.11,
                    page:.13, reward:.4, signal:.055, guardian:1.45, nova:1.6, fail:.41, success:.31, victory:1, defeat:1};
  function duck(t, strength, duration) {
    const p = underscoring.gain;
    fade(p, strength, t, .042);
    p.linearRampToValueAtTime(strength,t+duration*.5);
    p.linearRampToValueAtTime(1,t+duration);
  }
  function sfx(name, index) {
    if (!ctx || !wanted || D.hidden || !fxLevel) return;
    const t = ctx.currentTime + .004;
    if (t - (recent[name] ?? -20) < (cooldown[name] || .08)) return;
    recent[name] = t;
    const pan = random() * .82 - .41;
    const p = .92 + random() * .15;
    const shift = place().key;
    const chime = (notes, gap, level, length) => notes.forEach((m, i) =>
      bell(voice, t + gap * i, m + shift, level * (.96 ** i), length, (i % 2 ? 1 : -1) * .17));
    switch (name) {
      case 'page':
        air(fx,t,'bandpass',840,1880,.057,.22,.057,-pan,1.44);
        air(fx,t+.071,'bandpass',1930,580,.033,.23,.03,pan,1.17);
        tone(voice,t+.024,'reed',note(random()<.5 ? 57 : 62),.036,.43,.013,pan);
        break;
      case 'signal': {
        // The optional number identifies a channel in a pentatonic scanner.
        const k = Number.isInteger(index) ? ((index%5)+5)%5 : 0;
        const f = note([62,65,67,69,72][k]);
        tone(fx,t,'sine',f*.965,.081,.27,.011,(k-2)*.13,f,.041,.052);
        tone(fx,t+.041,'sine',f*2,.026,.21,.015,(k-2)*.16);
        break;
      }
      case 'success':
        chime([62,69,74],.066,.071,1.04);
        tone(voice,t+.04,'sine',note(50),.061,.71,.043,0,note(62),.39);
        break;
      case 'fail':
        tone(voice,t,'reed',note(57),.067,.45,.013,-.1,note(53),.26);
        tone(fx,t+.145,'low',note(50),.081,.67,.022,.17,note(45),.47);
        air(fx,t,'bandpass',710,341,.077,.34,.008,.1);
        break;
      case 'reward':
        duck(t,.67,1.18);
        chime([50,57,65,69,74],.097,.069,1.87);
        tone(voice,t+.16,'veil',note(50),.069,2.1,.29,-.2,note(50)*.998,1.7,.84);
        air(voice,t,'bandpass',420,2740,.079,.85,.37,.32);
        break;
      case 'guardian': {
        duck(t,.54,2.18);
        const pattern = [[38,45,41,38],[38,50,45,43],[38,46,45,33],[38,39,31,38]][chapter];
        const adr = [.062,.49,.72,1.23];
        pattern.forEach((m,i)=>{
          const at = t+adr[i], f=hz(m+places[chapter].key);
          drum(fx,at,i===3?47:71,.088+(i===3?.061:0),i%2?.21:-.21);
          tone(voice,at,'brass',f*.97,.077,i===3?2.6:1.17,.068,-pan,f,.15,.28);
          tone(voice,at+.016,places[chapter].timbre,f*1.985,.051,i===3?2.4:1.25,.14,pan,f*2,.24,.34);
        });
        air(voice,t+.3,'bandpass',140,1530,.118,1.19,.9,-.24);
        break;
      }
      case 'nova':
        duck(t,.4,3.47);
        air(voice,t,'bandpass',148,3210,.115,1.32,1.02,-.23);
        tone(voice,t,'sine',note(38),.081,1.27,.91,.18,note(69),1.1);
        drum(fx,t+1.11,46,.23);
        air(voice,t+1.09,'lowpass',1870,120,.27,2.66,.047,.11);
        [38,45,50,57,64,69].forEach((m,i)=>{
          const f=note(m), at=t+1.12+i*.091;
          tone(voice,at,i<2?'veil':'choir',f*.996,.071/(1+i*.3),3.39,.18,(i-2.5)*.21,f,.41,1.42);
        });
        bell(voice,t+2.04,74+shift,.054,3.78);
        break;
      case 'hover':
        tone(fx,t,'sine',note(69),.029,.14,.01,0,note(74),.079);
        break;
      case 'tap':
        tone(fx,t,'gold',note(72),.053,.129,.006,0,note(65),.065);
        tone(fx,t+.021,'sine',note(81),.024,.166);
        air(fx,t,'bandpass',1940,1230,.03,.078,.004);
        break;
      case 'open':
        chime([57,64],.061,.068,.57);
        air(fx,t,'bandpass',530,1850,.068,.35,.07);
        break;
      case 'deploy':
        tone(fx,t,'low',79,.103,.43,.013,pan,135,.141);
        tone(voice,t+.037,'gold',287,.062,.38,.012,-pan,440,.1);
        air(fx,t,'bandpass',1970,580,.106,.27,.014,pan);
        break;
      case 'shoot':
        tone(fx,t,'gold',(random() < .5 ? 303 : 467)*p,.044,.184,.008,pan,99*p,.143);
        air(fx,t,'bandpass',1940*p,335,.08,.17,.009,pan,1.28);
        break;
      case 'hit':
        air(fx,t,'bandpass',1370*p,245,.105,.157,.003,pan);
        tone(fx,t,'wire',176*p,.061,.137,.004,pan,94,.076);
        break;
      case 'blast':
        air(fx,t,'lowpass',1830*p,77,.26,.93,.008,pan);
        tone(fx,t,'low',105*p,.149,.76,.011,pan,41,.2);
        air(fx,t+.03,'bandpass',489,137,.21,.78,.036,-pan);
        air(fx,t+.14,'bandpass',927*p,290,.082,.95,.06,-pan,1.35);
        break;
      case 'thunder':
        duck(t,.58,1.64);
        air(voice,t,'bandpass',3300,143,.19,1.3,.016,.31);
        for (let i=0;i<4;i++) {
          const at = t + [0,.127,.278,.539][i];
          air(voice,at,'lowpass',1150/(i+1),85,.32,1.85,.027,Math.sin(i+1)*.6);
          tone(fx,at,'low',122-i*14,.171-i*.028,1.59,.03,pan,39,.58);
        }
        break;
      case 'alert':
        [0,.229].forEach(d => tone(fx,t+d,'reed',370,.065,.33,.042,0,339,.26));
        break;
      case 'error':
        tone(fx,t,'wire',187,.058,.27,.019,0,133,.121);
        break;
      case 'pause':
        chime([69,62],.052,.065,.52);
        break;
      case 'charge':
      case 'travel':
        air(voice,t,'bandpass',137,2750,.158,1.33,.78,pan);
        tone(voice,t,'low',55,.076,1.58,.72,-pan,name==='travel'?220:147,1.04);
        tone(voice,t+.023,'gold',111,.057,1.34,.731,pan,name==='travel'?440:294,1.04);
        if (name==='travel') {
          air(voice,t+.82,'lowpass',1390,114,.19,1.37,.066,-pan);
          tone(fx,t+.85,'sine',123,.128,1.75,.031,0,47,.56);
        }
        break;
      case 'reveal':
        chime([50,57,62,64,69],.154,.078,3.05);
        air(voice,t,'bandpass',550,3100,.089,2.14,.57,-.34);
        break;
      case 'upgrade':
        chime([62,69,74],.089,.078,1.17);
        break;
      case 'victory':
        duck(t,.58,1.98);
        drum(fx,t,59,.162);
        chime([50,57,62,65,69,76,74],.148,.094,3.3);
        tone(voice,t+.14,'veil',146.83,.081,3.78,.38,-.2,146.3,3);
        break;
      case 'defeat':
        duck(t,.53,2.58);
        drum(voice,t,48,.18);
        chime([65,64,58,57,50],.34,.073,3.4);
        tone(voice,t,'veil',147,.097,4.51,.32,0,73,3.32);
        break;
    }
  }
  W.sound = {enable, mode, region, levels};
  W.sfx = sfx;
})();
