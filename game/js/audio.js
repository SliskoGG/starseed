/* STARSEED v2 - original synthesized sound effects, one ambient loop and voice lines. */
;(() => {
  'use strict';
  let ctx = null, out = null, noiseBuf = null, on = true, music = null, voice = null, level = 0.55;

  function wake() {
    if (!on) return null;
    const AC = window.AudioContext || window.webkitAudioContext;
    if (!AC) return null;
    if (!ctx) {
      ctx = new AC();
      out = ctx.createGain();
      out.gain.value = 0.5;
      out.connect(ctx.destination);
      noiseBuf = ctx.createBuffer(1, ctx.sampleRate, ctx.sampleRate);
      const d = noiseBuf.getChannelData(0);
      for (let i = 0; i < d.length; i++) d[i] = Math.random() * 2 - 1;
    }
    if (ctx.state === 'suspended') ctx.resume();
    return ctx;
  }
  function env(vol, len, at) {
    const g = ctx.createGain(), t = ctx.currentTime + at;
    g.gain.setValueAtTime(0.0001, t);
    g.gain.exponentialRampToValueAtTime(vol, t + 0.01);
    g.gain.exponentialRampToValueAtTime(0.0001, t + len);
    g.connect(out);
    return [g, t];
  }
  function tone(freq, len, vol = 0.2, type = 'sine', end = freq, at = 0) {
    const [g, t] = env(vol, len, at), o = ctx.createOscillator();
    o.type = type;
    o.frequency.setValueAtTime(freq, t);
    o.frequency.exponentialRampToValueAtTime(Math.max(20, end), t + len);
    o.connect(g);
    o.start(t);
    o.stop(t + len + 0.05);
  }
  function noise(len, vol, cutoff, at = 0) {
    const [g, t] = env(vol, len, at), s = ctx.createBufferSource(), f = ctx.createBiquadFilter();
    s.buffer = noiseBuf;
    s.loop = true;
    f.type = 'lowpass';
    f.frequency.setValueAtTime(cutoff, t);
    f.frequency.exponentialRampToValueAtTime(80, t + len);
    s.connect(f);
    f.connect(g);
    s.start(t);
    s.stop(t + len + 0.05);
  }
  const fx = {
    tap: () => tone(620, 0.07, 0.12, 'triangle'),
    page: () => noise(0.18, 0.1, 2500),
    pause: () => tone(330, 0.12, 0.14, 'triangle', 250),
    deploy: () => tone(240, 0.22, 0.18, 'sawtooth', 520),
    shoot: () => tone(880, 0.08, 0.07, 'square', 260),
    hit: () => noise(0.12, 0.22, 1800),
    blast: () => { noise(0.55, 0.45, 900); tone(90, 0.5, 0.3, 'sine', 40); },
    thunder: () => { noise(1.1, 0.55, 600); tone(70, 0.9, 0.3, 'sine', 30); },
    charge: () => tone(300, 0.5, 0.14, 'sine', 900),
    alert: () => { tone(740, 0.16, 0.16, 'square', 740); tone(740, 0.16, 0.16, 'square', 740, 0.24); },
    alarm: () => { for (let i = 0; i < 3; i++) tone(520, 0.34, 0.14, 'sawtooth', 780, i * 0.4); },
    signal: () => tone(1040, 0.12, 0.09, 'sine', 1300),
    success: () => [523, 659, 784].forEach((f, i) => tone(f, 0.45, 0.16, 'sine', f, i * 0.11)),
    fail: () => tone(220, 0.6, 0.18, 'sawtooth', 90),
    reveal: () => [392, 587, 880].forEach((f, i) => tone(f, 0.8, 0.11, 'sine', f, i * 0.13)),
    travel: () => { noise(1.3, 0.25, 500); tone(60, 1.3, 0.2, 'sine', 120); },
    victory: () => [392, 494, 587, 784].forEach((f, i) => tone(f, 0.6, 0.16, 'triangle', f, i * 0.12)),
    defeat: () => [330, 262, 196].forEach((f, i) => tone(f, 0.8, 0.16, 'triangle', f * 0.9, i * 0.2)),
    nova: () => { noise(1.4, 0.5, 3000); tone(180, 1.4, 0.3, 'sine', 40); },
    guardian: () => { tone(110, 1.2, 0.25, 'sawtooth', 70); noise(1.2, 0.2, 400); }
  };
  window.sfx = name => {
    if (!wake()) return;
    (fx[name] || fx.tap)();
  };

  function loop() {
    if (!music) {
      music = new Audio('assets/audio/ambient.mp3');
      music.loop = true;
    }
    return music;
  }
  window.sound = {
    music(play) {
      const m = loop();
      m.volume = level;
      if (play && on) m.play().catch(() => {});
      else m.pause();
    },
    say(name) {
      this.hush();
      if (!on) return;
      voice = new Audio('assets/audio/' + name + '.mp3');
      voice.play().catch(() => {});
    },
    hush() {
      if (voice) voice.pause();
      voice = null;
    },
    enable(v) {
      on = !!v;
      if (!on) {
        this.hush();
        if (music) music.pause();
        if (ctx) ctx.suspend();
      }
    },
    get on() { return on; }
  };
})();
