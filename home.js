/* home.js – Regie der Startseite. Keine Bibliotheken, keine externen Dateien.
 * Ton entsteht im Browser (Web Audio) und nur nach Klick auf den Ton-Schalter.
 */
(function () {
  'use strict';
  var calm = matchMedia('(prefers-reduced-motion: reduce)').matches;
  var fine = matchMedia('(hover: hover) and (pointer: fine)').matches;
  var $ = function (s, r) { return (r || document).querySelector(s); };
  var $$ = function (s, r) { return Array.prototype.slice.call((r || document).querySelectorAll(s)); };
  var clamp = function (v, a, b) { return Math.max(a, Math.min(b, v)); };
  var root = document.documentElement;
  if (!('IntersectionObserver' in window)) return;
  if (!calm) root.classList.add('live');

  function once(el, opts, fn) {
    var io = new IntersectionObserver(function (es) {
      es.forEach(function (e) { if (e.isIntersecting) { io.unobserve(e.target); fn(e.target); } });
    }, opts);
    [].concat(el).forEach(function (n) { if (n) io.observe(n); });
  }
  function visible(el, fn) { new IntersectionObserver(function (es) { fn(es[es.length - 1].isIntersecting); }).observe(el); }
  function fit(cv) {
    var d = Math.min(window.devicePixelRatio || 1, 2), w = cv.clientWidth, h = cv.clientHeight;
    cv.width = w * d; cv.height = h * d;
    var c = cv.getContext('2d'); c.setTransform(d, 0, 0, d, 0, 0);
    return { c: c, w: w, h: h };
  }

  /* ---------- Markierung auf Überschriften ---------- */
  if (!calm) once($$('.sel'), { threshold: 1, rootMargin: '0px 0px -12% 0px' }, function (el) { el.classList.add('go'); });

  /* ---------- Ton (nur auf Wunsch) ---------- */
  var sound = (function () {
    var btn = $('.h-sound'), ac = null, rumble, master, on = false;
    if (!btn || calm || !(window.AudioContext || window.webkitAudioContext)) return { roll: function () {}, knock: function () {}, key: function () {} };
    btn.hidden = false;
    function boot() {
      ac = new (window.AudioContext || window.webkitAudioContext)();
      master = ac.createGain(); master.gain.value = 0; master.connect(ac.destination);
      var len = ac.sampleRate * 3, buf = ac.createBuffer(1, len, ac.sampleRate), d = buf.getChannelData(0), last = 0;
      for (var i = 0; i < len; i++) { last = (last + .03 * (Math.random() * 2 - 1)) / 1.03; d[i] = last * 4; }
      var src = ac.createBufferSource(); src.buffer = buf; src.loop = true;
      var lp = ac.createBiquadFilter(); lp.type = 'lowpass'; lp.frequency.value = 260;
      rumble = ac.createGain(); rumble.gain.value = 0;
      src.connect(lp); lp.connect(rumble); rumble.connect(master); src.start();
    }
    function hit(freq, to, dur, vol, type) {
      if (!on) return;
      var t = ac.currentTime, o = ac.createOscillator(), g = ac.createGain();
      o.type = type; o.frequency.setValueAtTime(freq, t); o.frequency.exponentialRampToValueAtTime(to, t + dur);
      g.gain.setValueAtTime(vol, t); g.gain.exponentialRampToValueAtTime(.0001, t + dur);
      o.connect(g); g.connect(master); o.start(t); o.stop(t + dur);
    }
    btn.addEventListener('click', function () {
      if (!ac) boot();
      if (ac.state === 'suspended') ac.resume();
      on = !on;
      master.gain.setTargetAtTime(on ? .8 : 0, ac.currentTime, .05);
      btn.setAttribute('aria-pressed', on);
      $('span', btn).textContent = on ? 'Ton ausschalten' : 'Ton einschalten';
      if (on) hit(120, 45, .3, .5, 'sine');
    });
    document.addEventListener('visibilitychange', function () { if (ac) document.hidden ? ac.suspend() : ac.resume(); });
    return {
      roll: function (v) { if (on) rumble.gain.setTargetAtTime(clamp(v, 0, 1) * .9, ac.currentTime, .08); },
      knock: function (v) { hit(90 + Math.random() * 40, 38, .16, clamp(v, 0, 1) * .5, 'sine'); },
      key: function () { hit(1500 + Math.random() * 500, 500, .025, .05, 'square'); }
    };
  })();

  /* ---------- Hero: Suchanfragen werden sichtbar ---------- */
  (function () {
    var hero = $('#hero'), cvs = $$('.h-queries canvas');
    if (!hero || cvs.length < 2) return;
    var Q = ['zahnarzt notdienst essen', 'heizung wartung kosten', 'steuerberater für gründer', 'dachdecker in der nähe', 'umzug essen köln', 'badsanierung ablauf', 'anwalt mietrecht erstberatung', 'photovoltaik lohnt sich das', 'friseur rüttenscheid', 'gebäudereinigung angebot', 'küche nach maß', 'rohrreinigung sofort', 'was kostet eine website', 'hausverwaltung wechseln', 'fotobox mieten hochzeit', 'nachlass auflösen ruhrgebiet', 'immobilie bewerten lassen', 'sicherheitsdienst event', 'tattoo entfernen essen', 'elektriker samstag', 'physiotherapie ohne termin', 'fahrrad reparatur heute'];
    function draw() {
      cvs.forEach(function (cv, n) {
        var f = fit(cv), c = f.c, lh = f.w < 700 ? 34 : 46, k = 0;
        c.clearRect(0, 0, f.w, f.h);
        c.font = '500 ' + (f.w < 700 ? 17 : 23) + 'px Inter, sans-serif';
        c.fillStyle = n ? '#2563EB' : '#CBD8EB';
        for (var y = 90, r = 0; y < f.h + lh; y += lh, r++) {
          var x = -((r * 137) % 260);
          while (x < f.w) { var s = Q[(k++ * 7 + r * 3) % Q.length]; c.fillText(s, x, y); x += c.measureText(s).width + lh; }
        }
      });
    }
    draw();
    if (document.fonts && document.fonts.ready) document.fonts.ready.then(draw);
    var lw = innerWidth, rt;
    addEventListener('resize', function () { if (innerWidth === lw) return; lw = innerWidth; clearTimeout(rt); rt = setTimeout(draw, 150); });
    if (calm) return;
    var lit = cvs[1], x = .5, y = .15, tx = null, ty = null, run = false, t0 = performance.now();
    function step(t) {
      if (!run) return;
      var s = (t - t0) / 1000, gx, gy;
      if (tx !== null) { gx = tx; gy = ty; }
      else if (hero.clientWidth > 1024) { gx = .74 + .2 * Math.sin(s * .5); gy = .3 + .17 * Math.cos(s * .8); }
      else { gx = .5 + .36 * Math.sin(s * .6); gy = .76 + .12 * Math.cos(s * .9); }
      x += (gx - x) * .07; y += (gy - y) * .07;
      lit.style.setProperty('--x', (x * 100).toFixed(2) + '%'); lit.style.setProperty('--y', (y * 100).toFixed(2) + '%');
      requestAnimationFrame(step);
    }
    visible(hero, function (v) { if (v && !run) { run = true; requestAnimationFrame(step); } else if (!v) run = false; });
    if (fine) {
      hero.addEventListener('pointermove', function (e) { var r = hero.getBoundingClientRect(); tx = (e.clientX - r.left) / r.width; ty = (e.clientY - r.top) / r.height; });
      hero.addEventListener('pointerleave', function () { tx = null; t0 = performance.now(); });
    }
  })();

  /* ---------- Leistungen: Zeile steuert Bühne ---------- */
  (function () {
    var items = $$('.h-work-item'), scenes = $$('.h-scene'), cur = 0;
    function show(i) {
      if (i === cur) return; cur = i; sound.key();
      items.forEach(function (n, k) { n.classList.toggle('is-on', k === i); });
      scenes.forEach(function (n, k) { n.classList.toggle('is-on', k === i); });
    }
    items.forEach(function (n, i) {
      n.addEventListener('pointerenter', function (e) { if (e.pointerType === 'mouse') show(i); });
      n.addEventListener('focusin', function () { show(i); });
      // Touch: erster Tipp öffnet, zweiter folgt dem Link
      if (!fine) $('a', n).addEventListener('click', function (e) { if (cur !== i) { e.preventDefault(); show(i); } });
    });
    // Szene 1 erst starten, wenn man sie sieht
    var stage = $('.h-stage');
    if (!calm && stage) { scenes[0].classList.remove('is-on'); once(stage, { threshold: .35 }, function () { scenes[cur].classList.add('is-on'); }); }
  })();

  /* ---------- Fels: Kugel, an zufälligen Ebenen abgeschlagen ---------- */
  function makeRock() {
    var g = (1 + Math.sqrt(5)) / 2, seed = 11, rnd = function () { seed = (seed * 16807) % 2147483647; return seed / 2147483647; };
    var V = [[-1, g, 0], [1, g, 0], [-1, -g, 0], [1, -g, 0], [0, -1, g], [0, 1, g], [0, -1, -g], [0, 1, -g], [g, 0, -1], [g, 0, 1], [-g, 0, -1], [-g, 0, 1]];
    var F = [[0, 11, 5], [0, 5, 1], [0, 1, 7], [0, 7, 10], [0, 10, 11], [1, 5, 9], [5, 11, 4], [11, 10, 2], [10, 7, 6], [7, 1, 8], [3, 9, 4], [3, 4, 2], [3, 2, 6], [3, 6, 8], [3, 8, 9], [4, 9, 5], [2, 4, 11], [6, 2, 10], [8, 6, 7], [9, 8, 1]];
    var norm = function (v) { var l = Math.hypot(v[0], v[1], v[2]); return [v[0] / l, v[1] / l, v[2] / l]; };
    V = V.map(norm);
    for (var s = 0; s < 3; s++) {
      var mid = {}, N = [];
      var m = function (a, b) { var k = a < b ? a + '_' + b : b + '_' + a; if (mid[k] === undefined) { V.push(norm([V[a][0] + V[b][0], V[a][1] + V[b][1], V[a][2] + V[b][2]])); mid[k] = V.length - 1; } return mid[k]; };
      F.forEach(function (f) { var a = m(f[0], f[1]), b = m(f[1], f[2]), c = m(f[2], f[0]); N.push([f[0], a, c], [f[1], b, a], [f[2], c, b], [a, b, c]); });
      F = N;
    }
    var P = [];
    for (var i = 0; i < 26; i++) P.push(norm([rnd() * 2 - 1, rnd() * 2 - 1, rnd() * 2 - 1]).concat(.74 + rnd() * .16));
    V = V.map(function (v) {
      var r = 1 + (rnd() - .5) * .012;
      v = [v[0] * r, v[1] * r, v[2] * r];
      P.forEach(function (p) { var d = v[0] * p[0] + v[1] * p[1] + v[2] * p[2] - p[3]; if (d > 0) v = [v[0] - p[0] * d, v[1] - p[1] * d, v[2] - p[2] * d]; });
      return v;
    });
    return { V: V, F: F.map(function (f) { return f.concat((rnd() - .5) * .09); }) };
  }

  var scenes = []; // {el, draw(p, dt) -> true solange Bewegung}

  (function () {
    var pin = $('.h-stone-pin'); if (!pin) return;
    var cv = $('canvas', pin), track = pin;
    if (!calm) { track = document.createElement('div'); track.className = 'h-stone-track'; pin.parentNode.insertBefore(track, pin); track.appendChild(pin); }
    var rock = makeRock(), f, W, H, th, words, dust = [], q = calm ? .82 : 0, lastS = 0, lastC = -1, vel = 0;
    var WORDS = ['Sichtbarkeit', 'Traffic', 'Anfragen'];
    var tilt = .42, ct = Math.cos(tilt), st = Math.sin(tilt);
    function size() {
      f = fit(cv); W = f.w; H = f.h;
      th = Math.atan2(H * (W < 700 ? .16 : .25), W);
      var fs = clamp(W * .105, 52, 150), x = W * .5;
      f.c.font = '640 ' + fs + 'px Inter, sans-serif'; try { f.c.letterSpacing = (-fs * .045) + 'px'; } catch (e) {}
      words = WORDS.map(function (w) { var o = { t: w, x: x, w: f.c.measureText(w).width, fs: fs }; x += o.w + fs * .75; return o; });
      words.end = x;
    }
    function render(dt) {
      var c = f.c, e = q, L = words.end - W * .06, s = L * e, R = (W < 700 ? .085 : .095) * H * (1 + .7 * e);
      if (W < 700) R = Math.min(R, W * .24);
      var sx = W * (.2 + .46 * e), gy0 = H * (W < 700 ? .6 : .55);
      // Weltkoordinate entlang des Hangs, die gerade unter dem Stein liegt
      var tan = Math.tan(th), cos = Math.cos(th), sin = Math.sin(th);
      c.clearRect(0, 0, W, H);
      // Hang
      c.fillStyle = '#0B1D3A'; c.beginPath(); c.moveTo(0, gy0);
      for (var i = 0; i <= W; i += 8) { var wx = i / cos + s - sx / cos; c.lineTo(i, gy0 + i * tan + Math.sin(wx * .021) * .8 + Math.sin(wx * .19) * .5); }
      c.lineTo(W, gy0 + W * tan); c.lineTo(W, H); c.lineTo(0, H); c.fill();
      // Wörter im Boden: hell, soweit der Stein darüber gerollt ist
      c.save(); c.translate(sx, gy0 + sx * tan); c.rotate(th);
      c.textBaseline = 'top';
      words.forEach(function (w) {
        var x = w.x - s, y = w.fs * .32;
        if (x > W * 1.2 || x + w.w < -W * 1.2) return;
        c.font = '640 ' + w.fs + 'px Inter, sans-serif'; try { c.letterSpacing = (-w.fs * .045) + 'px'; } catch (er) {}
        c.fillStyle = '#24395E'; c.fillText(w.t, x, y);
        if (x < 0) { c.save(); c.beginPath(); c.rect(-W * 2, 0, W * 2, w.fs * 2); c.clip(); c.fillStyle = '#fff'; c.fillText(w.t, x, y); c.restore(); }
      });
      c.restore();
      // Fels: um geneigte Achse gerollt, exakt auf den Boden gesetzt
      var a = s / (R * .9) + .6, ca = Math.cos(a), sa = Math.sin(a), low = -9, lowI = 0;
      var T = rock.V.map(function (v, k) {
        var x = v[0] * ca - v[1] * sa, y = v[0] * sa + v[1] * ca, z = v[2];
        var y2 = y * ct - z * st * .35, z2 = z * ct + y * st * .35, d = -x * sin + y2 * cos;
        if (d > low) { low = d; lowI = k; }
        return [x, y2, z2];
      });
      var cx = sx + sin * low * R, cy = gy0 + sx * tan - cos * low * R + 2;
      // Kontaktschatten
      c.save(); c.translate(sx, gy0 + sx * tan); c.rotate(th);
      var gr = c.createRadialGradient(0, 0, 0, 0, 0, R); gr.addColorStop(0, 'rgba(4,10,24,.75)'); gr.addColorStop(1, 'rgba(4,10,24,0)');
      c.scale(1, .16); c.fillStyle = gr; c.beginPath(); c.arc(0, 0, R, 0, 7); c.fill(); c.restore();
      c.lineWidth = .8; c.lineJoin = 'round';
      rock.F.forEach(function (F) {
        var A = T[F[0]], B = T[F[1]], C = T[F[2]];
        var ux = B[0] - A[0], uy = B[1] - A[1], uz = B[2] - A[2], vx = C[0] - A[0], vy = C[1] - A[1], vz = C[2] - A[2];
        var nx = uy * vz - uz * vy, ny = uz * vx - ux * vz, nz = ux * vy - uy * vx, l = Math.hypot(nx, ny, nz) || 1;
        if ((A[0] + B[0] + C[0]) * nx + (A[1] + B[1] + C[1]) * ny + (A[2] + B[2] + C[2]) * nz < 0) l = -l;
        nx /= l; ny /= l; nz /= l;
        if (nz <= 0) return;
        var k = clamp((-nx * .5 - ny * .72 + nz * .48) * .82 + .2 + F[3], 0, 1), b = clamp(ny * .5, 0, .3);
        var col = 'rgb(' + (38 + 186 * k | 0) + ',' + (50 + 182 * k | 0) + ',' + (78 + 166 * k + 40 * b | 0) + ')';
        c.fillStyle = c.strokeStyle = col;
        c.beginPath(); c.moveTo(cx + A[0] * R, cy + A[1] * R); c.lineTo(cx + B[0] * R, cy + B[1] * R); c.lineTo(cx + C[0] * R, cy + C[1] * R); c.closePath(); c.fill(); c.stroke();
      });
      // Splitter
      var v = Math.abs(s - lastS); vel += ((dt ? v / dt : 0) - vel) * .3;
      if (dt && v > 1.5 && dust.length < 70) for (i = 0; i < Math.min(3, v / 5); i++) dust.push({ x: s - R * .3 * Math.random(), y: 0, vx: (Math.random() - .7) * v * 9, vy: -(60 + Math.random() * v * 14), r: 1 + Math.random() * R * .035, l: 1 });
      c.save(); c.translate(sx, gy0 + sx * tan); c.rotate(th); c.fillStyle = '#5C6F93';
      dust = dust.filter(function (d) { d.x += d.vx * dt; d.y += d.vy * dt; d.vy += 900 * dt; d.l -= dt; if (d.y > 0 && d.vy > 0) { d.y = 0; d.vy *= -.35; d.vx *= .5; } if (d.l <= 0) return false; c.globalAlpha = Math.min(1, d.l * 2); c.fillRect(d.x - s - d.r, d.y - d.r * 2, d.r * 2, d.r * 1.7); return true; });
      c.restore();
      sound.roll(vel / 900);
      if (lowI !== lastC && v > 1) { if (Math.random() < .3) sound.knock(vel / 1100); lastC = lowI; }
      lastS = s;
    }
    size(); render(0);
    if (document.fonts && document.fonts.ready) document.fonts.ready.then(function () { size(); render(0); });
    var pw = innerWidth;
    addEventListener('resize', function () { if (innerWidth !== pw || Math.abs(cv.clientHeight - H) > 90) { pw = innerWidth; size(); render(0); } });
    if (calm) return;
    scenes.push({ el: track, draw: function (p, dt) {
      var g = clamp(p * 1.06, 0, 1), d = g - q; q += d * (1 - Math.exp(-dt * 7));
      if (Math.abs(d) < .0002 && !dust.length) { sound.roll(0); vel = 0; return false; }
      render(dt); return true;
    }, stop: function () { sound.roll(0); } });
  })();

  /* ---------- KI-Entwurf redigieren ---------- */
  (function () {
    var sec = $('.h-edit'); if (!sec || calm) return;
    var box = $('.h-draft', sec), trk = $('.h-draft-track', sec), parts = $$('.cut, .add', box), n = 0;
    parts = parts.map(function (el) {
      var add = el.classList.contains('add'), len = add ? 14 : el.textContent.length * .5, o = { el: el, add: add, a: n, b: n + len }; n += len;
      if (add) { var tx = el.textContent; el.textContent = ''; o.ch = tx.split('').map(function (ch) { var b = document.createElement('b'); b.textContent = ch; el.appendChild(b); return b; }); o.n = 0; }
      return o;
    });
    scenes.push({ el: sec, draw: function (p) {
      // schmal: nur der Entwurf ist gepinnt, nicht die ganze Sektion
      if (innerWidth <= 1024) { var r = trk.getBoundingClientRect(); p = clamp((innerHeight * .3 - r.top) / (r.height - innerHeight * .7), 0, 1); }
      var pos = clamp((p - .06) / .62, 0, 1) * n;
      parts.forEach(function (o) {
        var k = clamp((pos - o.a) / (o.b - o.a), 0, 1);
        if (o.add) { var m = Math.round(k * o.ch.length); if (m !== o.n) { if (m > o.n) sound.key(); o.n = m; o.ch.forEach(function (b, i) { b.classList.toggle('on', i < m); }); } }
        else { o.el.style.setProperty('--p', k.toFixed(3)); o.el.classList.toggle('off', k > .98); }
      });
      box.classList.toggle('done', p > .76);
      return false;
    } });
  })();

  /* ---------- Kreislauf: aktiver Schritt ---------- */
  (function () {
    var sec = $('.h-loop'); if (!sec || calm) return;
    var li = $$('.h-steps li', sec), num = $('.h-ring span', sec), fg = $('.h-ring .fg', sec), t = $$('.h-ring .t', sec), cur = -1;
    scenes.push({ el: sec, draw: function () {
      var best = 0, bd = 1e9, mid = innerHeight * .5;
      li.forEach(function (n, i) { var r = n.getBoundingClientRect(), d = Math.abs(r.top + r.height / 2 - mid); if (d < bd) { bd = d; best = i; } });
      if (best === cur) return false; cur = best; sound.key();
      li.forEach(function (n, i) { n.classList.toggle('on', i === best); });
      t.forEach(function (n, i) { n.classList.toggle('on', i <= best); });
      num.textContent = best + 1; fg.style.setProperty('--o', (1 - (best + (best === 5 ? 1 : 0)) / 6).toFixed(3));
      return false;
    } });
  })();

  /* ---------- Regionen: Karte ---------- */
  (function () {
    var map = $('.h-map'); if (!map) return;
    var mark = function (c) { $$('.to, .c', map).forEach(function (n) { n.classList.toggle('on', !!c && (c === 'all' || n.dataset.c === c)); }); };
    $$('.h-places a').forEach(function (a) {
      a.addEventListener('pointerenter', function () { mark(a.dataset.c); }); a.addEventListener('focus', function () { mark(a.dataset.c); });
      a.addEventListener('pointerleave', function () { mark(null); }); a.addEventListener('blur', function () { mark(null); });
    });
    if (!calm) once(map, { threshold: .3 }, function () { map.classList.add('go'); });
  })();

  /* ---------- Ein Taktgeber für alle Scroll-Szenen ---------- */
  if (calm || !scenes.length) return;
  var raf = 0, last = 0;
  function loop(t) {
    var dt = last ? Math.min(.05, (t - last) / 1000) : .016, more = false; last = t;
    scenes.forEach(function (s) {
      if (!s.on) return;
      var r = s.el.getBoundingClientRect(), p = clamp(-r.top / Math.max(1, r.height - innerHeight), 0, 1);
      if (s.draw(p, dt)) more = true;
    });
    if (more) raf = requestAnimationFrame(loop); else { raf = 0; last = 0; }
  }
  function kick() { if (!raf) raf = requestAnimationFrame(loop); }
  scenes.forEach(function (s) { visible(s.el, function (v) { s.on = v; if (v) kick(); else if (s.stop) s.stop(); }); });
  addEventListener('scroll', kick, { passive: true });
  addEventListener('resize', kick);
})();
