/* facts.js – kleine Bilder über den Zahlen, gezeichnet beim Hereinscrollen.
 * Bei "Bewegung reduzieren" steht sofort das fertige Bild.
 */
(function () {
  'use strict';
  var facts = [].slice.call(document.querySelectorAll('.fact')); if (!facts.length) return;
  var calm = matchMedia('(prefers-reduced-motion: reduce)').matches || !('IntersectionObserver' in window);
  var BLUE = '#3B76F6', MARK = '#BBD2FB', DIM = '#24406F', WHITE = '#fff';
  var clamp = function (v) { return v < 0 ? 0 : v > 1 ? 1 : v; }, ease = function (v) { v = clamp(v); return 1 - Math.pow(1 - v, 3); };
  var box = function (c, x, y, w, h, r, f) { if (h <= 0 || w <= 0) return; c.fillStyle = f; c.beginPath(); c.roundRect ? c.roundRect(x, y, w, h, Math.min(r, w / 2, h / 2)) : c.rect(x, y, w, h); c.fill(); };
  var dot = function (c, x, y, r, f) { c.fillStyle = f; c.beginPath(); c.arc(x, y, r, 0, 7); c.fill(); };

  // p läuft von 0 bis 1
  var F = {
    // zehn Jahre, das elfte läuft
    years: function (c, w, h, p) {
      var n = 11, g = w / n, bw = g * .56;
      for (var i = 0; i < n; i++) { var k = ease(p * 2.2 - i * .11), H = (h - 2) * k; box(c, i * g, h - H * (i === 10 ? .45 : 1), bw, H * (i === 10 ? .45 : 1), 4, i === 10 ? BLUE : MARK); }
      box(c, 0, h - 2, w - g + bw, 2, 1, DIM);
    },
    // 1.500 Punkte, einer pro Artikel
    articles: function (c, w, h, p) {
      var N = 1500, cols = Math.ceil(Math.sqrt(N * w / h)), rows = Math.ceil(N / cols), s = Math.min(w / cols, h / rows), d = s * .62, n = Math.round(N * ease(p * 1.05)), y0 = h - rows * s;
      for (var i = 0; i < N; i++) { var on = i < n; c.fillStyle = !on ? '#16305A' : n < N && n - i < 40 ? WHITE : (i * 7919) % 13 < 3 ? BLUE : MARK; c.fillRect((i % cols) * s, y0 + Math.floor(i / cols) * s, d, d); }
    },
    // vier Wochen, jeder Tag; heute blinkt
    daily: function (c, w, h, p) {
      var g = Math.min(w / 7, h / 4 * 1.55), gh = h / 4;
      for (var i = 0; i < 28; i++) { var k = ease(p * 6 - i * .18), x = (i % 7) * g, y = Math.floor(i / 7) * gh, W = g - 6, H = gh - 6; box(c, x, y, W, H, 4, '#16305A'); if (k) { c.globalAlpha = k; box(c, x + W * (1 - k) / 2, y + H * (1 - k) / 2, W * k, H * k, 4, i === 27 ? BLUE : MARK); c.globalAlpha = 1; } }
    },
    // du und Julian, nichts dazwischen
    direct: function (c, w, h, p) {
      var r = h * .24, W = Math.min(w, 300), a = r + 2, b = W - r - 2, y = h - r - 4, k = ease(p * 2.4), t = clamp((p - .4) / .6), u = t < .5 ? ease(t * 2) : 1 - ease(t * 2 - 1);
      box(c, a, y - 1.5, (b - a) * k, 3, 1, DIM); dot(c, a, y, r * ease(p * 3), MARK); dot(c, b, y, r * ease(p * 3 - 1), BLUE);
      if (t > 0 && t < 1) dot(c, a + (b - a) * u, y, 7, WHITE);
    },
    stars: function (c, w, h, p) {
      var g = Math.min(w / 5, h * .62), R = g * .44;
      for (var i = 0; i < 5; i++) { var k = ease(p * 3 - i * .4), x = g * i + g / 2, y = h - R - 4; [['#16305A', 1], [i === 4 ? BLUE : MARK, k]].forEach(function (o) { if (!o[1]) return; c.fillStyle = o[0]; c.beginPath(); for (var j = 0; j < 10; j++) { var q = (j % 2 ? R * .45 : R) * o[1], a = -Math.PI / 2 + j * Math.PI / 5 + (1 - o[1]) * 1.2; c.lineTo(x + Math.cos(a) * q, y + Math.sin(a) * q); } c.fill(); }); }
    },
    // vorher 100, nachher 287: maßstäblich
    growth: function (c, w, h, p) {
      var bw = Math.min(w * .3, 84), H = h / 2.87; box(c, 0, h - H * ease(p * 3), bw, H * ease(p * 3), 5, MARK);
      var k = ease(p * 1.5 - .4); box(c, bw + 14, h - (H + (h - H) * k) * ease(p * 3 - .4), bw, (H + (h - H) * k) * ease(p * 3 - .4), 5, BLUE);
    },
    triple: function (c, w, h, p) {
      var bw = Math.min(w * .3, 84), H = (h - 12) / 3; box(c, 0, h - H, bw, H, 5, MARK);
      for (var i = 0; i < 3; i++) { var k = ease(p * 3 - .5 - i * .55); if (!k) continue; c.globalAlpha = k; box(c, bw + 14, h - H - i * (H + 6) - (1 - k) * 36, bw, H, 5, BLUE); c.globalAlpha = 1; }
    },
    // die drei sichtbaren Plätze in der Kartenbox
    top3: function (c, w, h, p) {
      var W = Math.min(w, 260), g = h / 6;
      for (var i = 0; i < 6; i++) { var k = ease(p * 3 - i * .15), on = i < 3 ? ease(p * 2.6 - 1 - (2 - i) * .3) : 0, L = W * [1, .86, .94, .78, .88, .7][i]; box(c, 0, i * g, L * k, g - 6, 4, i < 3 ? '#16305A' : DIM); box(c, 0, i * g, L * on, g - 6, 4, BLUE); }
    }
  };

  // Ziffern rollen, Wörter schieben sich herein
  var roll = function (el) {
    var t = el.textContent.trim(), sr = document.createElement('span'), r = document.createElement('span'), word = !/\d/.test(t); sr.className = 'fact-sr'; sr.textContent = t; r.className = 'fact-roll'; r.setAttribute('aria-hidden', 'true');
    t.split('').forEach(function (ch, i) {
      var s = document.createElement('span'), n = document.createElement('i'), dig = /\d/.test(ch), list = [], j;
      if (dig) { for (j = 0; j < 10; j++) list.push(j); for (j = 0; j <= +ch; j++) list.push(j); } else list = [ch === ' ' ? '\u00a0' : ch];
      list.forEach(function (v) { var b = document.createElement('b'); b.textContent = v; n.appendChild(b); });
      n.style.setProperty('--from', dig ? '0' : '110%'); n.style.setProperty('--to', dig ? -(list.length - 1) * 1.2 + 'em' : '0'); n.style.setProperty('--d', i * (word ? .05 : .09) + 's');
      s.appendChild(n); r.appendChild(s);
    });
    el.textContent = ''; el.appendChild(sr); el.appendChild(r);
  };

  facts.forEach(function (f, i) {
    var cv = f.querySelector('canvas'), c = cv.getContext('2d'), fig = F[f.dataset.f], p = calm ? 1 : 0, raf = 0, w, h;
    var paint = function () { c.clearRect(0, 0, w, h); fig(c, w, h, p); };
    var size = function () { var d = Math.min(2, devicePixelRatio || 1); w = cv.clientWidth; h = cv.clientHeight; cv.width = w * d; cv.height = h * d; c.setTransform(d, 0, 0, d, 0, 0); paint(); };
    size(); addEventListener('resize', size); if (calm) return;
    roll(f.querySelector('.fact-num'));
    var play = function (wait) {
      if (raf) return; var t0 = 0;
      var tick = function (now) { t0 = t0 || now + wait; p = clamp((now - t0) / 2200); paint(); raf = p < 1 ? requestAnimationFrame(tick) : 0; }; raf = requestAnimationFrame(tick);
    };
    new IntersectionObserver(function (e, o) { if (!e[e.length - 1].isIntersecting) return; o.disconnect(); var wait = innerWidth > 900 ? i % 4 * 140 : 0; setTimeout(function () { f.classList.add('in'); }, wait); play(wait); }, { threshold: .45 }).observe(f);
    f.addEventListener('pointerenter', function (e) { if (e.pointerType === 'mouse' && p === 1) play(0); });
  });
})();

/* Werkzeuge: Band läuft, wird beim Scrollen schneller, hält bei Maus und Tastatur an */
(function () {
  'use strict';
  var sec = document.querySelector('.tools'); if (!sec || matchMedia('(prefers-reduced-motion: reduce)').matches || !('IntersectionObserver' in window)) return;
  var run = sec.querySelector('.tools-run'), ul = run.querySelector('ul'), x = 0, v = 0, on = false, hold = false, raf = 0, last = 0, sy = 0, W = 0;
  sec.classList.add('run');
  for (var i = 0; i < 2; i++) { var c = ul.cloneNode(true); c.setAttribute('aria-hidden', 'true'); [].forEach.call(c.querySelectorAll('a'), function (a) { a.tabIndex = -1; }); run.appendChild(c); }
  var tick = function (now) {
    raf = 0; if (!on) return;
    var dt = Math.min(.05, (now - last) / 1000), d = Math.abs(scrollY - sy); last = now; sy = scrollY;
    v += ((hold ? 0 : 55 + Math.min(d * 14, 420)) - v) * Math.min(1, dt * 5); W = W || ul.offsetWidth; x = (x + v * dt) % W;
    run.style.transform = 'translate3d(' + -x + 'px,0,0)'; raf = requestAnimationFrame(tick);
  };
  addEventListener('resize', function () { W = 0; });
  run.addEventListener('pointerenter', function (e) { if (e.pointerType === 'mouse') hold = true; }); run.addEventListener('pointerleave', function () { hold = false; });
  run.addEventListener('focusin', function (e) { if (!e.target.matches(':focus-visible')) return; hold = true; v = 0; run.parentNode.scrollLeft = 0; x = Math.max(0, e.target.offsetLeft - innerWidth * .3); run.style.transform = 'translate3d(' + -x + 'px,0,0)'; });
  run.addEventListener('focusout', function () { hold = false; });
  new IntersectionObserver(function (e) { on = e[e.length - 1].isIntersecting; if (on && !raf) { last = performance.now(); sy = scrollY; raf = requestAnimationFrame(tick); } }).observe(sec);
})();
