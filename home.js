/* home.js – Regie der Startseite. Keine Bibliotheken, keine externen Dateien.
 * Geräusche nur, wenn der Besucher die Musik einschaltet (sound.js).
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

  /* ---------- Geräusche: laufen nur mit, wenn die Musik an ist (sound.js) ---------- */
  var sound = (function () {
    var bus = window.jdSound || {}, rumble;
    var ready = function () {
      if (calm || !bus.on || !bus.ac || bus.ac.state !== 'running') return false;
      if (rumble) return true;
      var ac = bus.ac, len = ac.sampleRate * 3, buf = ac.createBuffer(1, len, ac.sampleRate), d = buf.getChannelData(0), last = 0;
      for (var i = 0; i < len; i++) { last = (last + .03 * (Math.random() * 2 - 1)) / 1.03; d[i] = last * 4; }
      var src = ac.createBufferSource(); src.buffer = buf; src.loop = true;
      var lp = ac.createBiquadFilter(); lp.type = 'lowpass'; lp.frequency.value = 260;
      rumble = ac.createGain(); rumble.gain.value = 0;
      src.connect(lp); lp.connect(rumble); rumble.connect(bus.out); src.start();
      return true;
    };
    function hit(freq, to, dur, vol, type) {
      if (!ready()) return;
      var ac = bus.ac, t = ac.currentTime, o = ac.createOscillator(), g = ac.createGain();
      o.type = type; o.frequency.setValueAtTime(freq, t); o.frequency.exponentialRampToValueAtTime(to, t + dur);
      g.gain.setValueAtTime(vol, t); g.gain.exponentialRampToValueAtTime(.0001, t + dur);
      o.connect(g); g.connect(bus.out); o.start(t); o.stop(t + dur);
    }
    return {
      roll: function (v) { if (ready()) rumble.gain.setTargetAtTime(clamp(v, 0, 1) * .7, bus.ac.currentTime, .08); },
      knock: function (v) { hit(90 + Math.random() * 40, 38, .16, clamp(v, 0, 1) * .4, 'sine'); },
      key: function () { hit(1500 + Math.random() * 500, 500, .025, .018, 'triangle'); }
    };
  })();

  /* ---------- Hero: SEO- und GEO-Begriffe werden sichtbar ---------- */
  (function () {
    var hero = $('#hero'), cvs = $$('.h-queries canvas');
    if (!hero || cvs.length < 2) return;
    var Q = ['generative engine optimization', 'seo freelancer essen', 'ai overviews', 'suchintention', 'chatgpt sichtbarkeit', 'core web vitals', 'query fan-out', 'topical authority', 'perplexity quellen', 'keyword recherche', 'strukturierte daten', 'geo optimierung', 'interne verlinkung', 'e-e-a-t', 'google ki-modus', 'local pack', 'llms.txt', 'title tag', 'marke in ki-antworten', 'indexierung', 'prompt tracking', 'content strategie', 'zitierfähige absätze', 'technisches seo', 'zero-click-suche'];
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
      else { gx = .5 + .4 * Math.sin(s * .6); gy = .2 + .08 * Math.cos(s * .9); }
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

  /* ---------- Leistungen: Auftritt, dann blättert die Bühne, bis jemand selbst wählt ---------- */
  (function () {
    var sec = $('.h-work'), items = $$('.h-work-item'), scenes = $$('.h-scene'), cur = 0, timer = 0, manual = calm, seen = false;
    if (!sec) return;
    function show(i) {
      if (i === cur) return; var old = cur; cur = i; sound.key();
      items.forEach(function (n, k) { n.classList.toggle('is-on', k === i); });
      scenes.forEach(function (n, k) { n.classList.toggle('was', k === old); n.classList.toggle('is-on', k === i); });
    }
    function pick(i) { manual = true; clearInterval(timer); timer = 0; sec.classList.remove('auto'); show(i); }
    function auto(on) {
      clearInterval(timer); timer = 0; sec.classList.remove('auto'); if (manual || !on) return;
      void sec.offsetWidth; sec.classList.add('auto'); timer = setInterval(function () { show((cur + 1) % items.length); }, 6500);
    }
    items.forEach(function (n, i) {
      n.addEventListener('pointerenter', function (e) { if (e.pointerType === 'mouse') pick(i); });
      n.addEventListener('focusin', function () { pick(i); });
      // Touch: erster Tipp öffnet, zweiter folgt dem Link
      if (!fine) $('a', n).addEventListener('click', function (e) { if (cur !== i) { e.preventDefault(); pick(i); } });
    });
    if (calm) return;
    $('.h-stage').addEventListener('pointerdown', function () { pick(cur); });
    once($('.h-head', sec), { threshold: .2, rootMargin: '0px 0px -8% 0px' }, function (n) { n.classList.add('in'); });
    // Beobachtet wird die Spalte, die Karten selbst stehen noch außerhalb
    var grid = $('.h-work-grid'); scenes[0].classList.remove('is-on');
    once(grid, { threshold: .18 }, function () { grid.classList.add('in'); setTimeout(function () { scenes[cur].classList.add('is-on'); seen = true; auto(true); }, 450); });
    visible(grid, function (v) { if (seen) auto(v); });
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
    var rock = makeRock(), f, W, H, th, words, dust = [], q = calm ? .82 : 0, lastS = 0, lastC = -1, vel = 0, u = 0, r = 0, puffs = [], stars = [];
    var WORDS = ['Sichtbarkeit', 'Traffic', 'Anfragen'];
    var tilt = .42, ct = Math.cos(tilt), st = Math.sin(tilt);
    function size() {
      f = fit(cv); W = f.w; H = f.h;
      th = Math.atan2(H * (W < 700 ? .16 : .25), W);
      var fs = clamp(W * .105, 52, 150), x = W * .5;
      f.c.font = '640 ' + fs + 'px Inter, sans-serif'; try { f.c.letterSpacing = (-fs * .045) + 'px'; } catch (e) {}
      words = WORDS.map(function (w) { var o = { t: w, x: x, w: f.c.measureText(w).width, fs: fs }; x += o.w + fs * .75; return o; });
      words.end = x;
      var sd = 7, rn = function () { sd = (sd * 16807) % 2147483647; return sd / 2147483647; };
      stars = []; for (var i = 0; i < clamp(W * H / 5200, 60, 260); i++) stars.push([rn() * W, rn() * H, .4 + Math.pow(rn(), 3) * 1.3, .25 + rn() * .6]);
    }
    // Rakete: steht hinter der Bahn, zündet, wenn der Fels vorbei ist, und zieht "Sichtbarkeit" hinter sich hoch
    function rocket(c, x, gy, tm) {
      var h = clamp(H * .2, 96, 190), w = h * .3, k = r * 4.2, lift = k < .55 ? 0 : Math.pow((k - .55) / 3.65, 2.1) * (gy + h * 1.6);
      var on = r > 0 && r < 1, sh = on && k < 1.5 ? Math.sin(tm * 70) * 1.3 : 0, y = gy - lift, i;
      if (lift > h * .5) { // Schweif mit Wort
        var fs = clamp(gy * (W < 700 ? .092 : .118), 34, 92), top = y + h * .16;
        c.save(); c.beginPath(); c.rect(x - fs, top, fs * 2, Math.max(0, gy - top)); c.clip();
        var tg = c.createLinearGradient(0, top, 0, gy); tg.addColorStop(0, 'rgba(127,169,255,.5)'); tg.addColorStop(1, 'rgba(127,169,255,0)'); c.fillStyle = tg; c.globalAlpha = 1 - r * .75; c.fillRect(x - w * .22, top, w * .44, gy - top); c.globalAlpha = 1;
        c.translate(x, gy - gy * .06); c.rotate(-Math.PI / 2); c.font = '640 ' + fs + 'px Inter, sans-serif'; try { c.letterSpacing = (-fs * .04) + 'px'; } catch (er) {} c.textBaseline = 'middle'; c.fillStyle = '#fff'; c.fillText('Sichtbarkeit', 0, 0);
        c.restore(); try { c.letterSpacing = '0px'; } catch (er) {}
      }
      puffs.forEach(function (p) { c.globalAlpha = p.l * .5; c.fillStyle = p.c; c.beginPath(); c.arc(p.x, p.y, p.r, 0, 7); c.fill(); }); c.globalAlpha = 1;
      if (y < -h * 1.2) return;
      c.save(); c.translate(x + sh, y);
      try { c.letterSpacing = '0px'; } catch (er) {}
      if (on) { // Flamme
        var fl = h * (.32 + .3 * Math.min(1, k)) * (.85 + .15 * Math.sin(tm * 47) + .08 * Math.sin(tm * 83));
        [['#2563EB', 1, 1], ['#7FA9FF', .7, .72], ['#fff', .4, .42]].forEach(function (z) { c.fillStyle = z[0]; c.beginPath(); c.moveTo(-w * .24 * z[1], -h * .09); c.quadraticCurveTo(-w * .3 * z[1], fl * z[2] * .5 - h * .05, 0, fl * z[2]); c.quadraticCurveTo(w * .3 * z[1], fl * z[2] * .5 - h * .05, w * .24 * z[1], -h * .09); c.fill(); });
      }
      c.fillStyle = '#2563EB'; [-1, 1].forEach(function (m) { c.beginPath(); c.moveTo(m * w * .42, -h * .42); c.quadraticCurveTo(m * w * .95, -h * .24, m * w * .9, 0); c.lineTo(m * w * .36, -h * .12); c.fill(); });
      c.fillStyle = '#33496F'; c.fillRect(-w * .26, -h * .12, w * .52, h * .06);
      var bg = c.createLinearGradient(-w / 2, 0, w / 2, 0); bg.addColorStop(0, '#fff'); bg.addColorStop(.55, '#EEF3FB'); bg.addColorStop(1, '#A9BBD8');
      var body = function () { c.beginPath(); c.moveTo(0, -h); c.bezierCurveTo(w * .5, -h * .82, w * .56, -h * .45, w * .36, -h * .1); c.lineTo(-w * .36, -h * .1); c.bezierCurveTo(-w * .56, -h * .45, -w * .5, -h * .82, 0, -h); };
      c.fillStyle = bg; body(); c.fill();
      c.save(); body(); c.clip(); c.fillStyle = '#2563EB'; c.fillRect(-w, -h, w * 2, h * .2); c.fillRect(-w, -h * .2, w * 2, h * .035); c.restore();
      c.fillStyle = '#0B1D3A'; c.beginPath(); c.arc(0, -h * .62, w * .17, 0, 7); c.fill(); c.strokeStyle = '#A9BBD8'; c.lineWidth = Math.max(1.5, w * .05); c.stroke();
      c.font = '700 ' + w * .27 + 'px Inter, sans-serif'; c.textAlign = 'center'; c.textBaseline = 'middle'; c.fillStyle = '#0B1D3A'; c.fillText('SEO', 0, -h * .36); c.textAlign = 'start';
      c.restore();
    }
    var time = 0;
    function render(dt) {
      time += dt; var c = f.c, e = q, L = words.end - W * .06, R = (W < 700 ? .085 : .095) * H * (1 + .7 * e);
      if (W < 700) R = Math.min(R, W * .24);
      var out = u * u * (W * .34 + R * 1.5), sx = W * (.2 + .46 * e) + out, gy0 = H * (W < 700 ? .6 : .55);
      // Weltkoordinate entlang des Hangs, die gerade unter dem Stein liegt
      var tan = Math.tan(th), cos = Math.cos(th), sin = Math.sin(th), s = L * e + out / cos;
      c.clearRect(0, 0, W, H);
      // Nacht zieht auf, während die Rakete steigt
      var n = clamp(r * 3, 0, 1), rx = W * (W < 700 ? .84 : .82) + L * (1 - e) * cos * 1, ry = gy0 + rx * tan, i;
      pin.classList.toggle('night', r > .1);
      if (n > 0) {
        var ng = c.createLinearGradient(0, 0, 0, H * .85); ng.addColorStop(0, '#081429'); ng.addColorStop(.6, '#14305F'); ng.addColorStop(1, '#3E6BC4');
        c.globalAlpha = n; c.fillStyle = ng; c.fillRect(0, 0, W, H); c.fillStyle = '#fff';
        stars.forEach(function (s, k) { c.globalAlpha = n * s[3] * (.75 + .25 * Math.sin(time * 2 + k)); c.beginPath(); c.arc(s[0], s[1], s[2], 0, 7); c.fill(); }); c.globalAlpha = 1;
      }
      if (dt) {
        if (r > .01 && r < .5 && puffs.length < 90) for (i = 0; i < 3; i++) { var sd = Math.random() < .5 ? -1 : 1; puffs.push({ x: rx + sd * 8, y: ry - 4, vx: sd * (30 + Math.random() * 150), vy: -Math.random() * 26, r: 5 + Math.random() * 9, l: 1, c: Math.random() < .5 ? '#DCE6F6' : '#A9BBD8' }); }
        puffs = puffs.filter(function (p) { p.x += p.vx * dt; p.y += p.vy * dt; p.vx *= 1 - 1.6 * dt; p.r += 17 * dt; p.l -= dt * .62; return p.l > 0; });
      }
      if (rx < W * 1.3) rocket(c, rx, ry + 3, time);
      // Hang
      c.fillStyle = '#0B1D3A'; c.beginPath(); c.moveTo(0, gy0);
      for (i = 0; i <= W; i += 8) { var wx = i / cos + s - sx / cos; c.lineTo(i, gy0 + i * tan + Math.sin(wx * .021) * .8 + Math.sin(wx * .19) * .5); }
      c.lineTo(W, gy0 + W * tan); c.lineTo(W, H); c.lineTo(0, H); c.fill();
      // Wörter im Boden: hell, soweit der Stein darüber gerollt ist
      c.save(); c.translate(sx, gy0 + sx * tan); c.rotate(th);
      c.textBaseline = 'top';
      words.forEach(function (w) {
        var x = w.x - s, y = w.fs * .32;
        if (x > W * 1.6 || x + w.w < -W * 1.8) return;
        c.font = '640 ' + w.fs + 'px Inter, sans-serif'; try { c.letterSpacing = (-w.fs * .045) + 'px'; } catch (er) {}
        c.fillStyle = '#24395E'; c.fillText(w.t, x, y);
        if (x < 0) { c.save(); c.beginPath(); c.rect(-W * 3, 0, W * 3, w.fs * 2); c.clip(); c.fillStyle = '#fff'; c.fillText(w.t, x, y); c.restore(); }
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
      sound.roll(Math.max(vel / 900, r > 0 && r < 1 ? .9 * (1 - r) : 0));
      if (lowI !== lastC && v > 1) { if (Math.random() < .3) sound.knock(vel / 1100); lastC = lowI; }
      lastS = s;
    }
    size(); render(0);
    if (document.fonts && document.fonts.ready) document.fonts.ready.then(function () { size(); render(0); });
    var pw = innerWidth;
    addEventListener('resize', function () { if (innerWidth !== pw || Math.abs(cv.clientHeight - H) > 90) { pw = innerWidth; size(); render(0); } });
    if (calm) return;
    scenes.push({ el: track, draw: function (p, dt) {
      // letztes Stück: der Fels rollt aus eigener Kraft aus dem Bild; beim Hochscrollen kommt er zurück
      var g = clamp(p / .72, 0, 1), d = g - q, go = p > .72 && q > .97 ? 1 : 0, u0 = u, r0 = r; q += d * (1 - Math.exp(-dt * 7));
      u = clamp(u + (go ? dt / 1.5 : -dt / .8), 0, 1);
      r = clamp(r + (go && u > .55 ? dt / 4.2 : go ? 0 : -dt / .9), 0, 1);
      if (Math.abs(d) < .0002 && u === u0 && r === r0 && !dust.length && !puffs.length) { sound.roll(0); vel = 0; return false; }
      render(dt); return true;
    }, stop: function () { sound.roll(0); } });
  })();

  /* ---------- Von der Frage zur Antwort (GEO) ---------- */
  (function () {
    var pin = $('.h-geo-pin'); if (!pin) return;
    var cv = $('canvas', pin), li = $$('.h-geo-steps li', pin), f, W, H, m, P, q = calm ? 1 : 0, time = 0, cur = -1;
    var SUB = ['geo optimierung', 'chatgpt quellen', 'marke in ki-antworten', 'geo freelancer'];
    var ASK = 'Wie wird meine Marke von KI empfohlen?';
    var ANS = 'KI-Systeme stützen sich auf Seiten mit *klaren, *belegten *Absätzen, eindeutigen Angaben zum Unternehmen und *Erwähnungen *auf *anderen *Websites.';
    var ANS_M = 'KI-Systeme stützen sich auf *klare, *belegte *Absätze und Erwähnungen.';
    var PICK = [1, 4, 6]; // diese Seiten liefern Absätze
    function size() {
      f = fit(cv); W = f.w; H = f.h; m = W < 900;
      var x0 = m ? 20 : Math.max(24, (W - 1152) / 2), w = W - x0 * 2, fs = m ? 13 : clamp(W / 86, 14, 18), i;
      P = { fs: fs, sub: [], doc: [] };
      if (m) {
        P.q = { x: x0, y: 8, w: w, h: 44 };
        for (i = 0; i < 4; i++) P.sub.push({ x: x0 + (i % 2) * (w / 2 + 4), y: 72 + (i >> 1) * 40, w: w / 2 - 4, h: 32 });
        P.a = { x: x0, y: H - 122, w: w, h: 118 };
        var dh = clamp((P.a.y - 28 - 164 - 10) / 2, 26, 76), dw = dh / 1.2;
        for (i = 0; i < 8; i++) P.doc.push({ x: x0 + (i % 4 + .5) * w / 4 - dw / 2, y: 164 + (i >> 2) * (dh + 10), w: dw, h: dh });
      } else {
        P.q = { x: x0, y: H / 2 - 48, w: w * .2, h: 96 };
        for (i = 0; i < 4; i++) P.sub.push({ x: x0 + w * .29, y: H * (.14 + i * .24) - 20, w: w * .18, h: 40 });
        var h = Math.min(H * .2, 104);
        for (i = 0; i < 8; i++) P.doc.push({ x: x0 + w * (.555 + (i % 2) * .085), y: H * (.14 + (i >> 1) * .24) - h / 2 + (i % 2 ? 12 : -4), w: h * .76, h: h });
        P.a = { x: x0 + w * .77, y: H / 2 - 135, w: w * .23, h: 270 };
      }
    }
    var out = function (r) { return m ? [r.x + r.w / 2, r.y + r.h] : [r.x + r.w, r.y + r.h / 2]; };
    var inn = function (r) { return m ? [r.x + r.w / 2, r.y] : [r.x, r.y + r.h / 2]; };
    function pt(a, b, t) { // Bezier mit weichem Ein- und Auslauf
      var k = m ? 1 : 0, c1 = a.slice(), c2 = b.slice(), mid = (a[k] + b[k]) / 2, u = 1 - t; k = m ? 1 : 0; c1[k] = mid; c2[k] = mid;
      return [0, 1].map(function (i) { return u * u * u * a[i] + 3 * u * u * t * c1[i] + 3 * u * t * t * c2[i] + t * t * t * b[i]; });
    }
    function link(c, a, b, g, col, w, flow, seed) {
      if (g <= 0) return;
      c.strokeStyle = col; c.lineWidth = w; c.beginPath(); c.moveTo(a[0], a[1]);
      for (var i = 1; i <= 26 * g; i++) { var p = pt(a, b, i / 26); c.lineTo(p[0], p[1]); }
      c.stroke();
      if (flow && g >= 1) for (i = 0; i < 3; i++) { var z = pt(a, b, (time * .32 + i / 3 + seed) % 1); c.fillStyle = '#fff'; c.beginPath(); c.arc(z[0], z[1], m ? 1.8 : 2.6, 0, 7); c.fill(); }
    }
    function rr(c, r, rad) { c.beginPath(); if (c.roundRect) c.roundRect(r.x, r.y, r.w, r.h, rad); else c.rect(r.x, r.y, r.w, r.h); }
    var seg = function (a, b) { var x = clamp((q - a) / (b - a), 0, 1); return x * x * (3 - 2 * x); };
    function render() {
      var c = f.c, fs = P.fs, i;
      c.clearRect(0, 0, W, H); c.textBaseline = 'middle'; c.lineCap = 'round';
      c.fillStyle = '#fff'; for (i = 0; i < 110; i++) { var sx = (i * 137.5) % 997 / 997 * W, sy = (i * 71.3 + 40 * q * (1 + i % 3)) % 499 / 499 * H; c.globalAlpha = .1 + (i % 7) * .05; c.fillRect(sx, sy, 1 + (i % 5 === 0), 1 + (i % 5 === 0)); } c.globalAlpha = 1;
      var gs = seg(.17, .3), gd = seg(.4, .54), gp = seg(.54, .66), ga = seg(.7, .82), gt = seg(.78, .96);
      // Verbindungen
      P.sub.forEach(function (s, i) { link(c, out(P.q), inn(s), clamp(gs * 1.6 - i * .12, 0, 1), '#3D5F9E', 1.6, q < .7, i * .21); });
      P.doc.forEach(function (d, i) {
        var s = P.sub[m ? i % 4 : i >> 1], hit = PICK.indexOf(i) > -1;
        link(c, out(s), inn(d), clamp(gd * 1.7 - i * .08, 0, 1), 'rgba(61,95,158,' + (hit ? 1 : 1 - gp * .75) + ')', 1.4, q < .7 && hit, i * .13);
        if (hit) link(c, out(d), inn(P.a), ga, '#7FA9FF', 2.4, true, i * .17);
      });
      // Frage, getippt
      var typed = Math.round(clamp(q / .13, 0, 1) * ASK.length), txt = ASK.slice(0, typed);
      c.fillStyle = '#fff'; rr(c, P.q, 14); c.fill(); c.fillStyle = '#0B1D3A'; c.font = '600 ' + (m ? 15 : fs) + 'px Inter, sans-serif';
      var words = ASK.split(' '), lines = [''], n = 0;
      words.forEach(function (w) { var t = lines[lines.length - 1]; if (c.measureText(t + w).width > P.q.w - 32) lines.push(w + ' '); else lines[lines.length - 1] = t + w + ' '; });
      var lh = fs * 1.35, y = P.q.y + P.q.h / 2 - (lines.length - 1) * lh / 2, cx = P.q.x + 16, cy = y;
      lines.forEach(function (l) { var part = txt.slice(n, n + l.length); if (part) { c.fillText(part, P.q.x + 16, y); cx = P.q.x + 18 + c.measureText(part.replace(/ $/, '')).width; cy = y; } n += l.length; y += lh; });
      if (q < .2 && time % 1.1 < .6) { c.fillStyle = '#2563EB'; c.fillRect(cx, cy - fs * .6, 2, fs * 1.2); }
      // Teilsuchen
      P.sub.forEach(function (s, i) {
        var g = clamp(gs * 2 - .7 - i * .1, 0, 1); if (!g) return;
        c.globalAlpha = g; c.fillStyle = '#2563EB'; rr(c, s, s.h / 2); c.fill(); c.fillStyle = '#fff';
        c.font = '500 ' + (m ? 12 : fs * .92) + 'px Inter, sans-serif'; c.textAlign = 'center'; c.fillText(SUB[i], s.x + s.w / 2, s.y + s.h / 2 + .5, s.w - 16); c.textAlign = 'left'; c.globalAlpha = 1;
      });
      // Webseiten mit Absätzen
      P.doc.forEach(function (d, i) {
        var g = clamp(gd * 2 - .6 - i * .06, 0, 1), hit = PICK.indexOf(i) > -1; if (!g) return;
        c.globalAlpha = g; c.fillStyle = '#0B1D3A'; rr(c, d, 6); c.fill(); c.globalAlpha = g * (hit ? 1 : 1 - gp * .72); c.fillStyle = '#E4ECF7'; c.fill();
        var u = d.h / 9;
        for (var k = 0; k < 6; k++) {
          var on = hit && (k === 2 || k === 3), wd = [.5, .8, .8, .62, .76, .4][k];
          if (on) { c.fillStyle = 'rgba(37,99,235,' + (.28 * gp) + ')'; c.fillRect(d.x + d.w * .05, d.y + u * (1.05 + k * 1.25) - u * .25, d.w * .9 * gp, u * 1.25); }
          c.fillStyle = on && gp > .4 ? '#2563EB' : k ? '#A9B9D3' : '#5B6F94'; c.fillRect(d.x + d.w * .1, d.y + u * (1.05 + k * 1.25), d.w * wd, u * (k ? .5 : .75));
        }
        c.globalAlpha = 1;
      });
      // Antwort
      if (ga > .5) {
        var A = P.a, g2 = (ga - .5) * 2, pad = m ? 14 : 22; c.globalAlpha = g2; c.fillStyle = '#fff'; rr(c, A, 14); c.fill();
        var as = m ? 13 : fs * 1.02, al = as * 1.5, ax = A.x + pad, ay = A.y + pad + al / 2, sp;
        c.font = '500 ' + as + 'px Inter, sans-serif'; sp = c.measureText(' ').width;
        var aw = (m ? ANS_M : ANS).split(' '), show = gt * 1.35 * aw.length;
        aw.forEach(function (w, i) {
          var hl = w[0] === '*', s = hl ? w.slice(1) : w, ww = c.measureText(s).width;
          if (ax + ww > A.x + A.w - pad) { ax = A.x + pad; ay += al; }
          var o = clamp(show - i, 0, 1);
          if (o) { c.globalAlpha = g2 * o; if (hl) { c.fillStyle = '#BBD2FB'; c.fillRect(ax - 2, ay - al * .42, ww + sp + 2, al * .84); } c.fillStyle = '#0B1D3A'; c.fillText(s, ax, ay); }
          ax += ww + sp;
        });
        var ch = clamp((gt - .7) / .3, 0, 1);
        if (ch > 0) { c.globalAlpha = ch; c.font = '600 ' + (m ? 13 : fs * .9) + 'px Inter, sans-serif'; var cw = c.measureText('deine-website.de').width + 20, hh = fs * 1.9, B = { x: A.x + pad, y: A.y + A.h - pad - hh + 4, w: Math.min(cw, A.w - pad * 2), h: hh }; c.fillStyle = '#2563EB'; rr(c, B, 6); c.fill(); c.fillStyle = '#fff'; c.fillText('deine-website.de', B.x + 10, B.y + hh / 2 + .5, B.w - 18); }
        c.globalAlpha = 1;
      }
    }
    size(); render();
    if (document.fonts && document.fonts.ready) document.fonts.ready.then(function () { size(); render(); });
    var pw = innerWidth; addEventListener('resize', function () { if (innerWidth !== pw || Math.abs(cv.clientHeight - H) > 60) { pw = innerWidth; size(); render(); } });
    if (calm) return;
    scenes.push({ el: $('.h-geo-track'), draw: function (p, dt) {
      time += dt; q += (clamp(p * 1.05, 0, 1) - q) * (1 - Math.exp(-dt * 8));
      var k = q < .16 ? 0 : q < .4 ? 1 : q < .69 ? 2 : 3;
      if (k !== cur) { cur = k; sound.key(); li.forEach(function (n, i) { n.classList.toggle('on', i === k); }); }
      render(); return true; // läuft weiter, solange sichtbar (fließende Punkte)
    } });
  })();

  /* ---------- Kreislauf: steigende Spirale in 3D ---------- */
  (function () {
    var sec = $('.h-loop'); if (!sec || calm) return;
    var cv = $('canvas', sec), li = $$('.h-steps li', sec), f, W, H, m, q = 0, cur = -1, S = Math.PI / 3, G = [];
    // Galaxie: zwei Hauptarme, zwei schwache Nebenarme, heller Kern
    function size() {
      f = fit(cv); W = f.w; H = f.h; m = W < 900; G = [];
      var sd = 23, rn = function () { sd = (sd * 16807) % 2147483647; return sd / 2147483647; }, ga = function () { return (rn() + rn() + rn() - 1.5) / 1.5; };
      for (var i = 0, N = m ? 1100 : 3000; i < N; i++) {
        var core = rn() < .2, t = core ? Math.abs(ga()) * .6 : .28 + Math.pow(rn(), .9) * 2.1, arm = (rn() < .86 ? 0 : 1) * Math.PI / 2 + (rn() < .5 ? 0 : Math.PI);
        G.push({ r: t, a: core ? rn() * 6.283 : arm - Math.log(t + .25) * 2.3 + ga() * .52, y: ga() * (core ? .16 : .06), s: .8 + Math.pow(rn(), 4) * 2, v: core ? .5 + rn() * .5 : (.3 + rn() * .7) * clamp(1.3 - t / 2.9, .2, 1), c: rn() });
      }
    }
    function render() {
      var c = f.c, end = clamp((q - .8) / .2, 0, 1), e = end * end * (3 - 2 * end);
      // Position auf der Spirale in Schritten: erst 0 bis 5, zum Schluss zwei Runden weiter
      var raw = clamp(q / .78, 0, 1) * 5, base = Math.floor(raw), fr = clamp((raw - base - .25) / .5, 0, 1), pos = base + fr * fr * (3 - 2 * fr) + e * 13;
      var rad = (m ? Math.min(W * .4, H * .2) : Math.min(W * .21, H * .36)) * (1 - e * .42), rise = rad * (.2 + e * .035), ox = m ? W * .5 : W * .72, oy = (m ? H * .55 : H * .6) - e * H * (m ? .15 : .34), D = rad * 4.2;
      var tilt = .36 - e * .08, ct = Math.cos(tilt), st = Math.sin(tilt), turn = .42;
      var proj = function (s) {
        var a = (s - pos) * S + turn, x = rad * Math.sin(a), z = rad * Math.cos(a), y = -(s - pos) * rise;
        var y2 = y * ct + z * st, z2 = z * ct - y * st, k = D / (D - z2);
        return [ox + x * k, oy + y2 * k, z2, k];
      };
      c.clearRect(0, 0, W, H); c.lineCap = 'round';
      var gr = rad * (1 + e * .75), gx = m ? ox : ox, spin = -pos * .16, gy = oy - pos * 0 - rad * .1;
      var glow = c.createRadialGradient(0, 0, 0, 0, 0, gr * 1.9); glow.addColorStop(0, 'rgba(96,140,255,.42)'); glow.addColorStop(.35, 'rgba(37,99,235,.2)'); glow.addColorStop(1, 'rgba(37,99,235,0)');
      c.save(); c.translate(gx, gy); c.scale(1, .46); c.fillStyle = glow; c.beginPath(); c.arc(0, 0, gr * 1.9, 0, 7); c.fill(); c.restore();
      G.forEach(function (g) {
        var a = g.a + spin * (1.5 - g.r * .22), x = Math.cos(a) * g.r * gr, z = Math.sin(a) * g.r * gr, y = g.y * gr, st2 = .4, y2 = y * .92 + z * st2, k = 1 / (1.05 - z * .92 / (gr * 5.2));
        var px = gx + x * k, py = gy + y2 * k; if (px < -4 || px > W + 4 || py < -4 || py > H + 4) return;
        c.globalAlpha = Math.min(1, g.v * (.55 + .45 * k)); c.fillStyle = g.c < .5 ? '#fff' : g.c < .85 ? '#9DBBFF' : '#5E8BFF'; var d = g.s * k; c.fillRect(px - d / 2, py - d / 2, d, d);
      });
      c.globalAlpha = 1;
      var parts = [], ahead = m ? 3 : 5.5, back = m ? 11 : 15, from = Math.max(-1.5, pos - back), to = pos + (e > .5 ? 0 : ahead * (1 - e * 2)), dS = .1, prev = proj(from);
      for (var s = from + dS; s <= to; s += dS) { var n = proj(s); parts.push({ z: (prev[2] + n[2]) / 2, a: prev, b: n, done: s <= pos + .01, s: s }); prev = n; }
      for (var i = Math.max(0, Math.ceil(from)); i <= to; i++) { var o = proj(i); parts.push({ z: o[2] + 2, o: o, i: i }); }
      var b = proj(pos); parts.push({ z: b[2] + 4, ball: b });
      var lw = rad * .05, mix = function (v) { return 'rgb(' + (11 + 244 * v | 0) + ',' + (29 + 226 * v | 0) + ',' + (72 + 183 * v | 0) + ')'; };
      var fade = function (s) { return s > pos ? clamp(1 - (s - pos) / ahead, 0, 1) : from > -1.5 ? clamp((s - from) / 5, 0, 1) : 1; };
      function line(p) { c.beginPath(); c.moveTo(p.a[0], p.a[1]); c.lineTo(p.b[0], p.b[1]); c.stroke(); }
      function disc(o, r, bg, fg, t) { c.fillStyle = bg; c.beginPath(); c.arc(o[0], o[1], r, 0, 7); c.fill(); c.fillStyle = fg; c.textAlign = 'center'; c.textBaseline = 'middle'; c.font = '700 ' + r * 1.1 + 'px Inter, sans-serif'; c.fillText(t, o[0], o[1] + r * .06); }
      // erst die hintere Hälfte, dann die vordere mit Abstand darüber
      [false, true].forEach(function (front) {
        var set = parts.filter(function (p) { return !p.ball && (p.z >= 0) === front; });
        if (front) { c.strokeStyle = 'rgba(11,29,58,.7)'; set.forEach(function (p) { if (p.a && p.z > rad * .4) { c.lineWidth = lw * p.a[3] * 2.4; line(p); } }); }
        set.forEach(function (p) {
          if (!p.a) return;
          var depth = clamp((p.z / rad + 1) / 2, 0, 1);
          c.strokeStyle = mix((p.done ? .5 + .5 * depth : .2 + .16 * depth) * fade(p.s)); c.lineWidth = lw * p.a[3] * (p.done ? 1 : .6); line(p);
        });
      });
      parts.sort(function (x, y) { return x.z - y.z; }).forEach(function (p) {
          if (!p.o) return;
          var on = p.i <= pos + .05, v = fade(p.i); if (v < .12) return;
          disc(p.o, rad * .1 * p.o[3], mix((on ? 1 : .32) * v), on ? '#0B1D3A' : mix(v), p.i % 6 + 1);
        });
      // aktueller Schritt: blauer Planet mit Lichtseite und Atmosphäre
      var pr = rad * .2 * b[3], at = c.createRadialGradient(b[0], b[1], pr * .9, b[0], b[1], pr * 1.7); at.addColorStop(0, 'rgba(127,169,255,.55)'); at.addColorStop(1, 'rgba(127,169,255,0)'); c.fillStyle = at; c.beginPath(); c.arc(b[0], b[1], pr * 1.7, 0, 7); c.fill();
      var pg = c.createRadialGradient(b[0] - pr * .45, b[1] - pr * .5, pr * .1, b[0], b[1], pr * 1.15); pg.addColorStop(0, '#6E9BFF'); pg.addColorStop(.45, '#2563EB'); pg.addColorStop(1, '#0F2F80');
      disc(b, pr, pg, '#fff', Math.round(pos) % 6 + 1);
      var k = q > .84 ? 6 : Math.min(5, Math.round(pos));
      if (k !== cur) { cur = k; sound.key(); sec.classList.toggle('again', k === 6); li.forEach(function (n, i) { n.classList.toggle('on', i === k); n.classList.toggle('past', i < k); }); }
    }
    size(); render();
    var pw = innerWidth; addEventListener('resize', function () { if (innerWidth !== pw || Math.abs(cv.clientHeight - H) > 60) { pw = innerWidth; size(); render(); } });
    scenes.push({ el: sec, draw: function (p, dt) { var d = p - q; q += d * (1 - Math.exp(-dt * 8)); render(); return Math.abs(d) > .0003; } });
  })();

  /* ---------- Regionen: Karte ---------- */
  (function () {
    var map = $('.h-map'); if (!map) return;
    // Nachtlichter: um jede Stadt streuen kleine Punkte, dazwischen das Ruhrgebiet
    (function () {
      var ns = 'http://www.w3.org/2000/svg', g = document.createElementNS(ns, 'g'), sd = 5, rn = function () { sd = (sd * 16807) % 2147483647; return sd / 2147483647; }, ga = function () { return (rn() + rn() + rn() + rn() - 2) / 2; };
      g.setAttribute('class', 'lights'); g.setAttribute('aria-hidden', 'true');
      var P = $$('.c circle', map).map(function (n) { return [+n.getAttribute('cx'), +n.getAttribute('cy')]; }), e = P[0], html = '';
      function dot(x, y, r, o) { html += '<circle cx="' + x.toFixed(1) + '" cy="' + y.toFixed(1) + '" r="' + r.toFixed(2) + '" opacity="' + o.toFixed(2) + '" style="--t:' + (rn() * 1.6).toFixed(2) + 's"/>'; }
      P.forEach(function (p) { html += [58, 36, 18].map(function (r) { return '<circle class="halo" cx="' + p[0] + '" cy="' + p[1] + '" r="' + r + '" opacity=".09"/>'; }).join(''); for (var i = 0; i < 150; i++) { var a = rn() * 6.283, d = Math.abs(ga()) * 84; dot(p[0] + Math.cos(a) * d, p[1] + Math.sin(a) * d * .8, .8 + rn() * 1.7, .4 + rn() * .6); } });
      P.forEach(function (p) { for (var i = 0; i < 26; i++) { var t = rn(), o = P[Math.floor(rn() * P.length)]; dot(p[0] + (o[0] - p[0]) * t + ga() * 22, p[1] + (o[1] - p[1]) * t + ga() * 22, .6 + rn() * .9, .2 + rn() * .45); } });
      g.innerHTML = html; var first = $('.c', map), host = first.parentNode; host.insertBefore(g, first);
    })();
    var mark = function (c) { $$('.to, .c', map).forEach(function (n) { n.classList.toggle('on', !!c && (c === 'all' || n.dataset.c === c)); }); };
    $$('.h-places a').forEach(function (a) {
      a.addEventListener('pointerenter', function () { mark(a.dataset.c); }); a.addEventListener('focus', function () { mark(a.dataset.c); });
      a.addEventListener('pointerleave', function () { mark(null); }); a.addEventListener('blur', function () { mark(null); });
    });
    if (!calm) once(map, { threshold: .3 }, function () { map.classList.add('go'); });
  })();

  /* ---------- Kundenstimmen auf Umlaufbahnen ---------- */
  (function () {
    var box = $('.h-orbits'), vs = $$('.h-voice'), list = $('.h-voices'); if (!box || calm || !vs.length) return;
    // Bahnen und Auswahl kommen im Aufbau vor den Text, damit mobil erst die Planeten stehen
    list.parentNode.insertBefore(box, list);
    var ns = 'http://www.w3.org/2000/svg', svg = document.createElementNS(ns, 'svg'), el = [0, 1].map(function () { var e = document.createElementNS(ns, 'ellipse'); svg.appendChild(e); return e; });
    svg.setAttribute('aria-hidden', 'true'); box.insertBefore(svg, box.firstChild);
    var W, H, a = 0, cur = 0, wait = 0, held = false, hover = false, on = false, last = 0, T = -.21, sp = 1;
    var moons = vs.map(function (v, i) {
      var b = document.createElement('button'), name = $('cite', v).textContent; b.type = 'button'; b.className = 'h-moon'; b.setAttribute('aria-label', 'Stimme von ' + name);
      b.innerHTML = '<b></b><span></span>'; b.firstChild.textContent = name.split(' ').map(function (w) { return w[0]; }).join(''); b.lastChild.textContent = name;
      b.addEventListener('click', function () { held = true; pick(i); sound.key(); }); box.appendChild(b); return b;
    });
    function pick(i) { cur = i; wait = 0; vs.forEach(function (v, n) { v.classList.toggle('on', n === i); moons[n].setAttribute('aria-pressed', n === i); }); }
    function R(o) { return o ? [W * .43, H * .4] : [W * .285, H * .235]; }
    function size() { W = box.clientWidth; H = box.clientHeight; el.forEach(function (e, o) { var r = R(o); e.setAttribute('cx', W / 2); e.setAttribute('cy', H / 2); e.setAttribute('rx', r[0]); e.setAttribute('ry', r[1]); e.setAttribute('transform', 'rotate(' + T * 57.3 + ' ' + W / 2 + ' ' + H / 2 + ')'); }); place(); }
    function place() {
      moons.forEach(function (b, i) {
        var o = i % 8 < 3 ? 0 : 1, n = o ? 5 : 3, k = o ? i - 3 : i, t = k / n * 6.2832 + (o ? a : -a * 1.5 + .6), r = R(o), x = Math.cos(t) * r[0], y = Math.sin(t) * r[1], d = Math.sin(t);
        b.style.transform = 'translate3d(' + (W / 2 + x * Math.cos(T) - y * Math.sin(T)).toFixed(1) + 'px,' + (H / 2 + x * Math.sin(T) + y * Math.cos(T)).toFixed(1) + 'px,0) scale(' + (.9 + d * .14).toFixed(3) + ')';
        b.style.zIndex = d > 0 ? 60 : 40;
      });
    }
    function tick(n) {
      if (!on) return; var dt = Math.min(.05, (n - last) / 1000); last = n;
      sp += ((hover ? 0 : 1) - sp) * Math.min(1, dt * 5); a += dt * .11 * sp; place();
      if (!held && !hover && (wait += dt) > 6.5) pick((cur + 1) % vs.length);
      requestAnimationFrame(tick);
    }
    box.addEventListener('pointerover', function (e) { if (e.pointerType === 'mouse') hover = !!e.target.closest('.h-moon'); }); box.addEventListener('pointerleave', function () { hover = false; });
    box.addEventListener('focusin', function () { held = true; });
    size(); pick(0); addEventListener('resize', size);
    visible(box, function (v) { if (v && !on) { on = true; last = performance.now(); requestAnimationFrame(tick); } else if (!v) on = false; });
  })();

  /* ---------- Schluss: Rakete zieht über den Planetenrand ---------- */
  (function () {
    var sec = $('.cta-banner'); if (!sec) return;
    var cv = document.createElement('canvas'), f, W, H, R, cy, L = [], on = false, t = 3, last = 0; cv.className = 'h-orbit'; cv.setAttribute('aria-hidden', 'true'); var sk = $('.jd-sky', sec); sec.insertBefore(cv, sk ? sk.nextSibling : sec.firstChild);
    function size() {
      f = fit(cv); W = f.w; H = f.h; var cap = Math.min(150, H * .26); R = Math.max(W * W / (7.2 * cap), 560); cy = H - cap + R; L = [];
      var sd = 31, rn = function () { sd = (sd * 16807) % 2147483647; return sd / 2147483647; }, hubs = []; for (var i = 0; i < 16; i++) hubs.push([rn() * W * 1.5, 14 + rn() * cap, 14 + rn() * 34]);
      for (i = 0; i < 620; i++) { var b = hubs[Math.floor(rn() * 16)], g = rn() + rn() + rn() - 1.5, g2 = rn() + rn() + rn() - 1.5, dp = b[1] + g2 * b[2] * .42; if (dp > 4) L.push([b[0] + g * b[2] * 1.7, dp, .6 + rn() * 1.1, .3 + rn() * .7]); }
    }
    function draw(dt) {
      var c = f.c, i; t += dt; c.clearRect(0, 0, W, H);
      var at = c.createRadialGradient(W / 2, cy, R * .985, W / 2, cy, R + 92); at.addColorStop(0, 'rgba(110,155,255,.85)'); at.addColorStop(.2, 'rgba(37,99,235,.42)'); at.addColorStop(1, 'rgba(37,99,235,0)');
      c.fillStyle = at; c.beginPath(); c.arc(W / 2, cy, R + 92, 0, 7); c.fill();
      c.fillStyle = '#0B1D3A'; c.beginPath(); c.arc(W / 2, cy, R, 0, 7); c.fill();
      c.strokeStyle = 'rgba(200,218,255,.9)'; c.lineWidth = 1.3; c.beginPath(); c.arc(W / 2, cy, R, 0, 7); c.stroke();
      c.fillStyle = '#FFD9A0';
      L.forEach(function (l) { var x = (l[0] + t * 5) % (W * 1.5) - W * .25, a = Math.asin(clamp((x - W / 2) / R, -1, 1)), y = cy - Math.cos(a) * R + l[1]; if (y > H || x < 0 || x > W) return; c.globalAlpha = l[3] * clamp(l[1] / 30, .35, 1); c.fillRect(x, y, l[2] * 1.6, l[2]); });
      c.globalAlpha = 1;
      // eine Umrundung alle 20 Sekunden, davon 11 im Bild
      var half = Math.asin(Math.min(.98, (W / 2 + 90) / (R + 46))), k = calm ? .72 : (t % 20) / 11, a0 = -half + k * half * 2, o = R + 46, s = W < 700 ? 46 : 64;
      if (k < 1.25) {
        var tail = c.createLinearGradient(W / 2 + Math.sin(a0 - .32) * o, 0, W / 2 + Math.sin(a0) * o, 0); tail.addColorStop(0, 'rgba(157,187,255,0)'); tail.addColorStop(1, 'rgba(255,255,255,.85)');
        c.strokeStyle = tail; c.lineWidth = 2.4; c.lineCap = 'round'; c.beginPath(); c.arc(W / 2, cy, o, a0 - .32 - Math.PI / 2, a0 - Math.PI / 2); c.stroke();
        c.save(); c.translate(W / 2 + Math.sin(a0) * o, cy - Math.cos(a0) * o); c.rotate(a0 + Math.PI / 2); var w = s * .32;
        c.fillStyle = '#7FA9FF'; c.beginPath(); c.moveTo(-w * .26, 0); c.lineTo(0, s * (.36 + .1 * Math.sin(t * 40))); c.lineTo(w * .26, 0); c.fill();
        c.fillStyle = '#2563EB'; [-1, 1].forEach(function (m) { c.beginPath(); c.moveTo(m * w * .4, -s * .42); c.quadraticCurveTo(m * w, -s * .22, m * w * .9, s * .03); c.lineTo(m * w * .3, -s * .06); c.fill(); });
        c.fillStyle = '#fff'; c.beginPath(); c.moveTo(0, -s); c.bezierCurveTo(w * .55, -s * .8, w * .55, -s * .4, w * .36, 0); c.lineTo(-w * .36, 0); c.bezierCurveTo(-w * .55, -s * .4, -w * .55, -s * .8, 0, -s); c.fill();
        c.fillStyle = '#0B1D3A'; c.beginPath(); c.arc(0, -s * .58, w * .17, 0, 7); c.fill(); c.restore();
      }
    }
    function tick(n) { if (!on) return; draw(Math.min(.05, (n - last) / 1000)); last = n; requestAnimationFrame(tick); }
    size(); draw(0); addEventListener('resize', function () { if (cv.clientWidth !== W || Math.abs(cv.clientHeight - H) > 30) { size(); draw(0); } });
    if (!calm) visible(sec, function (v) { if (v && !on) { on = true; last = performance.now(); requestAnimationFrame(tick); } else if (!v) on = false; });
  })();

  /* ---------- Ein Taktgeber für alle Scroll-Szenen ---------- */
  /* ---------- Trefferliste wird Antwort, Eintrag steigt ins Local Pack ---------- */
  (function () {
    var ease = function (x) { return x * x * (3 - 2 * x); };
    function scene(row, paint) {
      if (!row) return;
      var q = calm ? 1 : 0; paint(q);
      if (calm) return;
      scenes.push({ el: row, draw: function (_, dt) {
        var r = row.getBoundingClientRect(), vh = innerHeight, d = clamp((vh * .5 - r.top) / (r.height - vh * .45), 0, 1) - q;
        q += d * (1 - Math.exp(-dt * 7)); paint(q); return Math.abs(d) > .0004;
      } });
    }
    var A = $('.h-ins-a'), B = $('.h-ins-b');
    if (A) {
      var ask = 'was kostet ein seo freelancer', qs = $('.h-serp-q span', A), cur = $('.h-serp-q i', A), box = $('.h-serp-a', A), res = $$('.h-serp-list div', A), chips = $$('.h-serp-a b', A), last = -1;
      var ws = 'Das hängt von *Umfang, *Wettbewerb *und *Ziel ab. Üblich sind Tagessätze oder feste Pakete, oft nach einer kurzen Analyse.'.split(' ').map(function (w, i) {
        var s = document.createElement('span'), p = $('p', box); if (w[0] === '*') { s.className = 'hl'; w = w.slice(1); } s.textContent = w + ' '; p.appendChild(s); return s;
      });
      scene(A, function (q) {
        var n = Math.round(clamp(q / .16, 0, 1) * ask.length); if (n !== last) { qs.textContent = ask.slice(0, n); if (last > -1) sound.key(); last = n; }
        cur.style.opacity = q < .2 ? 1 : 0;
        res.forEach(function (el, i) { // einblenden, dann von oben nach unten wegkippen
          var inn = ease(clamp((q - .1 - i * .02) / .08, 0, 1)), out = ease(clamp((q - .32 - i * .045) / .26, 0, 1));
          el.style.opacity = inn * (1 - out * .35);
          var fall = $('.h-serp', A).clientHeight - $('.h-serp-list', A).offsetTop - el.offsetHeight * .85 - (4 - i) * 9 - el.offsetTop;
          el.style.transform = 'translate3d(' + (i % 2 ? 1 : -1) * out * 14 + 'px,' + ((1 - inn) * 40 + out * fall) + 'px,' + -Math.sin(out * Math.PI) * 220 + 'px) rotateX(' + (-Math.sin(out * Math.PI) * 50 - out * 48) + 'deg) rotateZ(' + (i % 2 ? 1 : -1) * out * (2 + i) + 'deg)';
        });
        var g = ease(clamp((q - .36) / .16, 0, 1)); box.style.opacity = clamp(g * 3, 0, 1); box.style.transform = 'rotateX(' + (1 - g) * -85 + 'deg)';
        var w = clamp((q - .43) / .37, 0, 1) * (ws.length + 3); ws.forEach(function (s, i) { s.style.opacity = clamp((w - i) / 2, 0, 1); });
        chips.forEach(function (c, i) { var k = ease(clamp((q - .82 - i * .05) / .08, 0, 1)); c.style.opacity = k; c.style.transform = 'translateY(' + (1 - k) * 24 + 'px) scale(' + (.8 + .2 * k) + ')'; });
      });
    }
    if (B) {
      var plane = $('.h-pack-plane', B), pins = $$('.h-pin', B), ring = $('.h-pack-ring', B), list = $$('.h-pack-list div', B), rank = -1;
      scene(B, function (q) {
        var tilt = ease(clamp(q / .4, 0, 1)) * 56, rot = -28 + q * 50, up = ease(clamp((q - .45) / .4, 0, 1)), H = $('.h-pack-list', B).clientHeight / 5;
        plane.style.transform = 'rotateX(' + tilt + 'deg) rotateZ(' + rot + 'deg) scale(' + (1.25 - .25 * clamp(q / .4, 0, 1) + up * .22) + ')';
        pins.forEach(function (p, i) { // Pins bleiben aufrecht und fallen nacheinander
          var k = clamp((q - .12 - i * .05) / .1, 0, 1), f = (1 - k * k) * 260, me = i === 4;
          p.style.visibility = k ? 'visible' : 'hidden';
          p.style.transform = 'translateZ(' + (f + 6) + 'px) rotateZ(' + -rot + 'deg) rotateX(' + -tilt + 'deg) scale(' + (me ? 1 + up * .3 : 1 - up * .15) + ')';
        });
        var pulse = clamp((q - .42) / .43, 0, 1); ring.style.transform = 'scale(' + ease(pulse) + ')'; ring.style.opacity = pulse ? 1 - pulse * .35 : 0;
        var pos = 4 * (1 - up), now = Math.round(pos); if (now !== rank) { if (rank > -1) sound.key(); rank = now; }
        list.forEach(function (el, i) {
          var me = i === 4, y = me ? pos : i + ease(clamp(i + 1 - pos, 0, 1)), inn = ease(clamp((q - .2 - i * .03) / .1, 0, 1));
          el.style.transform = 'translate3d(0,' + (y * H + (1 - inn) * 60) + 'px,0) scale(' + (me ? 1 + Math.sin(up * Math.PI) * .04 : 1) + ')';
          el.style.opacity = inn * (me ? 1 : 1 - clamp(y - 2, 0, 1) * .65);
        });
      });
    }
  })();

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
