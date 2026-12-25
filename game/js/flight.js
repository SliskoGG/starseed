/* STARSEED v2 - the crossing from the hangar to the Giza Approach, drawn live on a canvas. */
;(() => {
  'use strict';
  // map.webp: longitude 6..42, latitude 23..49, 65.6 px per degree east and 80 px per degree north
  const at = (lon, lat) => [(lon - 6) * 65.6, (49 - lat) * 80];
  const MAPW = 2361, MAPH = 2080, LENGTH = 22, TAKEOFF = 1.2, TOUCH = 19.6;
  const A = at(17.6, 43.6), B = at(31.13, 29.98), C1 = [A[0] + 120, A[1] + 520], C2 = [B[0] - 330, B[1] - 420];
  const names = [
    ['ADRIATIC FLATS', 15.9, 42.9, 0.62], ['BALKAN HIGHLANDS', 21.6, 44.6, 0], ['AEGEAN SHALLOWS', 25.2, 37.9, 0],
    ['MEDITERRANEAN', 20.2, 34.6, 0], ['ANATOLIA', 32.5, 39.2, 0], ['NILE DELTA', 29.2, 31.9, 0], ['WESTERN DESERT', 25.5, 28, 0]
  ];
  const faces = { MIRA: 'mira', BOGDAN: 'bogdan', 'OLD MAN': 'oldman' };
  const clamp = (v, a, b) => Math.min(b, Math.max(a, v));
  const smooth = v => { v = clamp(v, 0, 1); return v * v * (3 - 2 * v); };
  const lerp = (a, b, t) => a + (b - a) * t;
  const bez = t => {
    const u = 1 - t;
    return [0, 1].map(i => u * u * u * A[i] + 3 * u * u * t * C1[i] + 3 * u * t * t * C2[i] + t * t * t * B[i]);
  };

  window.flight = function flight(root, lines, done) {
    root.innerHTML =
      '<div class="flight"><canvas></canvas><div class="vignette"></div>' +
      '<div class="flighthead"><p class="tag">Crossing</p><h2>Hangar to Giza</h2></div>' +
      '<div class="readout"><span><small>Distance</small><b data-r="km"></b></span><span><small>Altitude</small><b data-r="alt"></b></span><span><small>Fuel</small><b>-1</b></span></div>' +
      '<button type="button" class="skip">Skip the flight</button>' +
      '<div class="radio" hidden><img alt=""><div><b></b><p></p></div></div>' +
      '<div class="arrivalcard"><p class="tag">Egypt · Sector 1 of 3</p><h1>The Giza Approach</h1></div></div>';
    const wrap = root.firstChild, canvas = wrap.querySelector('canvas'), c = canvas.getContext('2d');
    const radio = wrap.querySelector('.radio'), face = radio.querySelector('img'), who = radio.querySelector('b'), said = radio.querySelector('p');
    const km = wrap.querySelector('[data-r=km]'), alt = wrap.querySelector('[data-r=alt]'), card = wrap.querySelector('.arrivalcard');
    const map = new Image(), cloud = new Image();
    map.src = 'assets/img/map.webp';
    cloud.src = 'assets/img/cloud.webp';

    let seed = 5;
    const rnd = () => (seed = (seed * 16807) % 2147483647) / 2147483647;
    const clouds = Array.from({ length: 34 }, () => ({ x: rnd() * MAPW, y: rnd() * MAPH, s: 130 + rnd() * 300, a: .35 + rnd() * .4, v: 3 + rnd() * 7, r: rnd() < .5 ? -1 : 1 }));

    let frame = 0, start = 0, spoken = -1, dead = false, w = 0, h = 0, camX = A[0], camY = A[1], lastAngle = 1.2;

    function size() {
      const d = Math.min(2, window.devicePixelRatio || 1);
      w = wrap.clientWidth;
      h = wrap.clientHeight;
      canvas.width = w * d;
      canvas.height = h * d;
      c.setTransform(d, 0, 0, d, 0, 0);
    }

    function glow(x, y, r, color) {
      const g = c.createRadialGradient(x, y, 0, x, y, r);
      g.addColorStop(0, color);
      g.addColorStop(1, 'rgba(0,0,0,0)');
      c.fillStyle = g;
      c.beginPath();
      c.arc(x, y, r, 0, 7);
      c.fill();
    }

    function poly(points, fill, stroke) {
      c.beginPath();
      points.forEach((p, i) => (i ? c.lineTo(p[0], p[1]) : c.moveTo(p[0], p[1])));
      c.closePath();
      c.fillStyle = fill;
      c.fill();
      if (stroke) { c.strokeStyle = stroke; c.lineWidth = .8; c.stroke(); }
    }

    // top-down freighter, nose towards +x
    function ship(x, y, angle, s, t, thrust) {
      c.save();
      c.translate(x, y);
      c.rotate(angle);
      c.scale(s, s);
      const flick = 1 + Math.sin(t * 34) * .12;
      for (const side of [-13, 13]) glow(-27, side, 15 * flick * thrust, 'rgba(120,235,255,.9)');
      glow(-31, 0, 20 * flick * thrust, 'rgba(120,235,255,.8)');
      for (const m of [-1, 1]) {
        poly([[-6, m * 7], [-16, m * 21], [-2, m * 21], [8, m * 8]], '#77706a', '#2a2623');
        poly([[-25, m * 9], [-25, m * 18], [3, m * 18], [9, m * 13.5], [3, m * 9]], '#bdb4a4', '#332e29');
        poly([[-19, m * 11], [-19, m * 16], [-8, m * 16], [-8, m * 11]], '#8f3f2e');
      }
      poly([[-30, -7], [-30, 7], [12, 9], [25, 5], [31, 0], [25, -5], [12, -9]], '#d8d0bf', '#35302b');
      poly([[-30, 0], [-30, 7], [12, 9], [25, 5], [31, 0]], 'rgba(40,30,20,.22)');
      poly([[-20, -5], [-20, 5], [2, 5], [2, -5]], '#a89f8e', '#5a534a');
      poly([[-14, -5], [-14, 5], [-9, 5], [-9, -5]], '#8f3f2e');
      poly([[14, -4], [14, 4], [23, 2.6], [25, 0], [23, -2.6]], '#1d3f4c', '#9fe6ef');
      c.restore();
    }

    function label(text, x, y, rot, px, color, spacing) {
      c.save();
      c.translate(x, y);
      c.rotate(rot);
      c.font = '700 ' + px + 'px Barlow, "Arial Narrow", sans-serif';
      const widths = [...text].map(ch => c.measureText(ch).width + spacing);
      let cx = -(widths.reduce((a, b) => a + b, 0) - spacing) / 2;
      c.textBaseline = 'middle';
      c.lineWidth = 3;
      c.strokeStyle = 'rgba(8,14,18,.55)';
      c.fillStyle = color;
      [...text].forEach((ch, i) => { c.strokeText(ch, cx, 0); c.fillText(ch, cx, 0); cx += widths[i]; });
      c.restore();
    }

    function draw(t) {
      const p = clamp((t - TAKEOFF) / (TOUCH - TAKEOFF), 0, 1), u = lerp(p, smooth(p), .55);
      const pos = bez(u), next = bez(Math.min(1, u + .004)), prev = bez(Math.max(0, u - .004));
      lastAngle = Math.atan2(next[1] - prev[1], next[0] - prev[0]);
      const height = smooth(t / 3.2) * (1 - smooth((t - 17) / 3));
      // the camera pulls out over the sea and closes in on the plateau
      const view = t < 9 ? lerp(560, 1150, smooth((t - .6) / 7)) : lerp(1150, 580, smooth((t - 14) / 6.5));
      const scale = Math.max(Math.max(w, h) / view, Math.max(w / MAPW, h / MAPH));
      camX = clamp(pos[0], w / 2 / scale, MAPW - w / 2 / scale);
      camY = clamp(pos[1], h / 2 / scale, MAPH - h / 2 / scale);
      const sx = x => (x - camX) * scale + w / 2, sy = y => (y - camY) * scale + h / 2;

      c.fillStyle = '#10222c';
      c.fillRect(0, 0, w, h);
      if (map.complete && map.naturalWidth) c.drawImage(map, sx(0), sy(0), MAPW * scale, MAPH * scale);

      const small = Math.min(w, h) < 520;
      c.globalAlpha = .7;
      for (const [text, lon, lat, rot] of names) {
        const q = at(lon, lat);
        label(text, sx(q[0]), sy(q[1]), rot, small ? 11 : 15, '#f3ead2', small ? 2.5 : 5);
      }
      c.globalAlpha = 1;

      // planned route, then the part already flown
      c.lineCap = 'round';
      const trace = (from, to) => {
        c.beginPath();
        for (let i = 0; i <= 90; i++) {
          const q = bez(lerp(from, to, i / 90));
          if (i) c.lineTo(sx(q[0]), sy(q[1])); else c.moveTo(sx(q[0]), sy(q[1]));
        }
        c.stroke();
      };
      c.setLineDash([2, 9]);
      c.strokeStyle = 'rgba(255,238,200,.75)';
      c.lineWidth = 2;
      trace(u, 1);
      c.setLineDash([]);
      c.strokeStyle = 'rgba(255,190,110,.3)';
      c.lineWidth = 7;
      trace(0, u);
      c.strokeStyle = '#ffd79a';
      c.lineWidth = 2;
      trace(0, u);

      // markers
      const pulse = (t * .8) % 1;
      for (const [q, name, color] of [[A, 'HANGAR', '122,240,235'], [B, 'GIZA', '255,184,120']]) {
        const x = sx(q[0]), y = sy(q[1]);
        c.strokeStyle = 'rgba(' + color + ',' + (1 - pulse) + ')';
        c.lineWidth = 1.5;
        c.beginPath(); c.arc(x, y, 8 + pulse * 30, 0, 7); c.stroke();
        c.fillStyle = 'rgb(' + color + ')';
        c.beginPath(); c.arc(x, y, 4, 0, 7); c.fill();
        label(name, x, y + 26, 0, 17, '#fff', 4);
      }
      // the plateau comes into view beside the landing point
      const near = smooth((t - 15.5) / 2.5);
      if (near > 0) {
        c.globalAlpha = near;
        const unit = Math.min(w, h) / 900;
        [[-118, -18, 30], [-72, 12, 24], [-36, 38, 17]].forEach(([dx, dy, r]) => {
          const x = sx(B[0]) + dx * unit * 1.5, y = sy(B[1]) + dy * unit * 1.5, k = r * unit * 1.3;
          poly([[x - k * 1.9, y + k * .7], [x + k * 1.2, y + k], [x + k * 3.4, y + k * .2]], 'rgba(40,20,8,.4)');
          poly([[x - k, y + k * .55], [x, y - k], [x, y + k]], '#e8c88f', '#6b4a28');
          poly([[x, y - k], [x + k, y + k * .55], [x, y + k]], '#8a6238', '#6b4a28');
        });
        c.globalAlpha = 1;
      }

      if (cloud.complete && cloud.naturalWidth) {
        c.globalCompositeOperation = 'multiply';
        c.globalAlpha = .22;
        for (const k of clouds) {
          if (k.y > 1350) continue;
          const cx = sx(k.x + t * k.v + 40), cy = sy(k.y + 55), cw = k.s * scale;
          if (cx > -cw && cx < w + cw && cy > -cw && cy < h + cw) c.drawImage(cloud, cx - cw / 2, cy - cw / 2, cw, cw);
        }
        c.globalCompositeOperation = 'source-over';
        c.globalAlpha = 1;
      }

      // ship and its shadow
      const x = sx(pos[0]), y = sy(pos[1]), s = (small ? .8 : 1.15) * (1 + height * .28);
      c.save();
      c.translate(x + height * 34, y + height * 46);
      c.rotate(lastAngle);
      c.fillStyle = 'rgba(0,0,0,' + (.42 - height * .14) + ')';
      c.beginPath(); c.ellipse(0, 0, 30 * s, 13 * s, 0, 0, 7); c.fill();
      c.restore();
      for (let i = 1; i < 26 && p > 0; i++) {
        const q = bez(Math.max(0, u - i * .0042));
        glow(sx(q[0]), sy(q[1]), 2.5 + i * .5, 'rgba(235,240,240,' + .22 * (1 - i / 26) + ')');
      }
      ship(x, y, lastAngle, s, t, .45 + height * .55);

      // clouds drift above the ship, closer to the camera than the ground
      if (cloud.complete && cloud.naturalWidth) {
        const depth = 1.45;
        for (const k of clouds) {
          const cx = (k.x + t * k.v - camX) * scale * depth + w / 2, cy = (k.y - camY) * scale * depth + h / 2;
          const cw = k.s * scale * depth;
          if (cx < -cw || cx > w + cw || cy < -cw || cy > h + cw) continue;
          const d = Math.hypot(cx - x, cy - y);
          c.globalAlpha = k.a * clamp(d / 160, .35, 1) * clamp((k.y - 300) / 900, .3, 1) * (k.y > 1350 ? .3 : 1);
          c.drawImage(cloud, cx - cw / 2, cy - cw / 2, cw, cw);
        }
        c.globalAlpha = 1;
      }

      km.textContent = Math.round((1 - u) * 1880) + ' km';
      alt.textContent = Math.round(height * 2400) + ' m';
      card.style.opacity = smooth((t - 19.4) / 1.2);
    }

    function speak(t) {
      let i = -1;
      lines.forEach((l, n) => { if (t >= l.at) i = n; });
      if (i < 0) return;
      const l = lines[i];
      if (i !== spoken) {
        spoken = i;
        face.src = 'assets/img/' + faces[l.who] + '.webp';
        who.textContent = l.who + ' · intercom';
        window.sound.say(l.voice);
      }
      said.textContent = l.text.slice(0, Math.ceil((t - l.at) * 34));
      radio.hidden = t > l.at + 4.2 || t > 19.4;
    }

    function finish() {
      if (dead) return;
      destroy();
      done();
    }
    function destroy() {
      dead = true;
      cancelAnimationFrame(frame);
      window.removeEventListener('resize', size);
      window.sound.hush();
    }
    function step(now) {
      if (dead) return;
      if (!canvas.isConnected) return destroy();
      start = start || now;
      const t = (now - start) / 1000;
      draw(Math.min(t, LENGTH));
      speak(t);
      if (t >= LENGTH) return finish();
      frame = requestAnimationFrame(step);
    }

    wrap.querySelector('.skip').onclick = finish;
    window.addEventListener('resize', size);
    size();
    window.sfx('travel');
    let begun = false;
    const go = () => { if (!begun && !dead) { begun = true; frame = requestAnimationFrame(step); } };
    map.onload = map.onerror = go;
    setTimeout(go, 1500);
    return { destroy };
  };
})();
