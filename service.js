/* service.js – Regie der Leistungsseiten. Keine Bibliotheken, keine externen Dateien. */
(function () {
  'use strict';
  var calm = matchMedia('(prefers-reduced-motion: reduce)').matches, fine = matchMedia('(hover: hover) and (pointer: fine)').matches;
  var $ = function (s, r) { return (r || document).querySelector(s); };
  var $$ = function (s, r) { return Array.prototype.slice.call((r || document).querySelectorAll(s)); };
  var clamp = function (v, a, b) { return Math.max(a, Math.min(b, v)); };
  var ease = function (x) { x = clamp(x, 0, 1); return x * x * (3 - 2 * x); };
  if (!('IntersectionObserver' in window)) return;

  /* ---------- Szenen: Elemente in einem Raum von 560 x 560, bewegt über paint(k, t) ---------- */
  function build(stage) {
    var world = document.createElement('div'), tilt = document.createElement('div');
    world.className = 'sv-world'; tilt.className = 'sv-tilt'; world.appendChild(tilt); stage.appendChild(world);
    var add = function (cls, w, h, txt) { var e = document.createElement('div'); e.className = cls; if (w) e.style.width = w + 'px'; if (h) e.style.height = h + 'px'; if (txt) e.textContent = txt; tilt.appendChild(e); return e; };
    var put = function (e, x, y, o) {
      o = o || {};
      e.style.transform = 'translate3d(' + x + 'px,' + y + 'px,' + (o.z || 0) + 'px) rotateX(' + (o.rx || 0) + 'deg) rotateY(' + (o.ry || 0) + 'deg) rotateZ(' + (o.rz || 0) + 'deg) scale(' + (o.sx === undefined ? (o.s === undefined ? 1 : o.s) : o.sx) + ',' + (o.s === undefined ? 1 : o.s) + ')';
      e.style.opacity = o.o === undefined ? 1 : o.o;
    };
    return { world: world, tilt: tilt, add: add, put: put };
  }
  var S = {
    // Aus vielen Aufgaben werden drei, in Reihenfolge
    sort: function (g) {
      var T = ['Seite für das Hauptkeyword', 'Title Tags überarbeiten', 'Ladezeit mobil', 'Bilder umbenennen', 'Meta Keywords pflegen', 'Footer-Texte kürzen', 'Alte News löschen', 'Schema ergänzen', 'Slider austauschen'];
      var P = [[250, 330, -70, 9], [10, 150, 40, -7], [230, 60, -20, 5], [20, 20, -110, -10], [300, 190, 60, 8], [40, 410, 10, 6], [270, 450, -60, -8], [0, 280, -130, 11], [180, 250, 90, -5]];
      var c = T.map(function (t, i) { var e = g.add('x-card' + (i > 2 ? ' dim' : ''), 0, 62, ''); if (i < 3) { var n = document.createElement('span'); n.className = 'x-num'; n.textContent = i + 1; e.appendChild(n); } e.appendChild(document.createTextNode(t)); return e; });
      return { D: 10, still: 7, paint: function (k, t) {
        c.forEach(function (e, i) {
          var a = k(.1 + i * .09, .8 + i * .09), m = k(2.4 + i * .12, 3.8 + i * .12), p = P[i], top = i < 3, fl = Math.sin(t * 1.1 + i * 1.7) * 7 * (1 - m);
          var x = top ? 60 : 78 + (i % 2) * 14, y = top ? 60 + i * 96 : 400 + (i - 3) * 11;
          if (top) { e.classList.toggle('on', m > .6); e.firstChild.style.display = 'grid'; }
          g.put(e, p[0] + (x - p[0]) * m, p[1] + (y - p[1]) * m + fl + (1 - a) * 90, { z: p[2] * (1 - m) + Math.sin(m * Math.PI) * 120 + (top ? 0 : -(8 - i) * 14 * m), rz: p[3] * (1 - m) + (top ? 0 : (i % 2 ? 2 : -2) * m), rx: top ? 0 : 38 * m, s: top ? 1 + m * .22 : 1, o: a * (top ? 1 : 1 - m * .35) });
          e.style.transformOrigin = '0 0';
        });
      } };
    },
    // Text entsteht: Überschrift, Absätze, markierte Antwort, Treffer bei Google
    write: function (g) {
      var doc = g.add('x-doc', 420, 480), h = g.add('x-txt', 0, 0, ''), H = 'Was kostet eine Website?', cur = g.add('x-bar b', 3, 32), W = [330, 350, 290, 0, 340, 352, 318, 200, 0, 345, 300, 240];
      var hl = g.add('x-pill l', 366, 104), bars = W.map(function (w) { return w ? g.add('x-bar', w, 12) : null; });
      var hit = g.add('x-doc navy', 400, 132), r1 = g.add('x-txt w', 0, 0, H), r2 = g.add('x-bar n', 330, 11), r3 = g.add('x-bar n', 260, 11), pos = g.add('x-pill', 104, 40, 'Platz 1');
      hl.style.transformOrigin = '0 50%'; hl.style.borderRadius = '6px';
      return { D: 10, still: 8, paint: function (k, t) {
        var back = k(5.4, 6.6), n = Math.round(clamp((t - .7) / 1.3, 0, 1) * H.length), yy = -back * 26, o = { z: -back * 120, ry: -back * 9 };
        var sh = function (z) { return { z: z - back * 120, ry: -back * 9 }; };
        g.put(doc, 50, 30 + (1 - k(0, .8)) * 60 + yy, Object.assign({ o: k(0, .6) }, o));
        if (h.textContent.length !== n) h.textContent = H.slice(0, n); g.put(h, 84, 64 + yy, sh(1));
        g.put(cur, 88 + h.offsetWidth, 66 + yy, { z: 1 - back * 120, o: t < 2.3 && t % .8 < .5 ? 1 : 0 });
        bars.forEach(function (b, i) { if (b) g.put(b, 86, 126 + i * 28 + yy, Object.assign(sh(3), { sx: Math.max(.001, k(2 + i * .16, 2.5 + i * .16)), o: 1 })); });
        g.put(hl, 74, 226 + yy, Object.assign(sh(2), { sx: Math.max(.001, k(4.3, 5)), o: 1 }));
        var f = k(5.7, 6.7), fy = 392 + (1 - f) * 170;
        g.put(hit, 130, fy, { z: 60, o: f }); g.put(r1, 158, fy + 24, { z: 62, o: f });
        g.put(r2, 158, fy + 74, { z: 62, sx: Math.max(.001, k(6.5, 7)), o: f }); g.put(r3, 158, fy + 96, { z: 62, sx: Math.max(.001, k(6.7, 7.2)), o: f });
        var p = k(7.1, 7.5); g.put(pos, 410, fy - 22, { z: 80, s: .6 + p * .4, o: p });
      } };
    },
    // Überschrift wird umgeschrieben, bis jemand klickt
    copy: function (g) {
      var doc = g.add('x-doc', 500, 430), L = ['Willkommen bei uns', 'Ihr starker Partner', 'Wir finden den Fehler,'], tx = L.map(function (l) { return g.add('x-txt', 0, 0, l); }), l4 = g.add('x-txt', 0, 0, 'bevor er teuer wird.'), st = [g.add('x-strike', 10), g.add('x-strike', 10)];
      var b1 = g.add('x-bar', 380, 12), b2 = g.add('x-bar', 300, 12), btn = g.add('x-pill', 190, 58, 'Termin anfragen'), ring = g.add('x-ring', 120, 120), ptr = g.add('x-ptr'), ok = g.add('x-card on', 236, 66, 'Neue Anfrage');
      tx.concat(l4).forEach(function (e) { e.style.fontSize = ''; e.style.setProperty('font-size', '36px', 'important'); });
      return { D: 10, still: 8.6, paint: function (k, t) {
        var a = k(0, .7); g.put(doc, 30, 50 + (1 - a) * 60, { o: a });
        [0, 1].forEach(function (i) {
          var s = .7 + i * 1.7, on = k(s, s + .4), cut = k(s + .7, s + 1.1), out = k(s + 1.3, s + 1.8);
          g.put(tx[i], 72, 98 + (1 - on) * 30 - out * 46, { z: 2, o: on * (1 - out), rx: out * 60 }); st[i].style.width = tx[i].offsetWidth + 'px';
          g.put(st[i], 72, 122 - out * 46, { z: 3, sx: Math.max(.001, cut), o: 1 - out });
        });
        [tx[2], l4].forEach(function (e, i) { var on = k(4.1 + i * .3, 4.6 + i * .3); g.put(e, 72, 98 + i * 48 + (1 - on) * 30, { z: 2, o: on }); });
        g.put(b1, 74, 224, { z: 2, sx: Math.max(.001, k(4.9, 5.4)) }); g.put(b2, 74, 252, { z: 2, sx: Math.max(.001, k(5.1, 5.6)) });
        var bi = k(5.4, 5.8), press = k(7, 7.12) - k(7.16, 7.4), mv = k(5.9, 6.9), hit = clamp((t - 7.1) / .7, 0, 1);
        g.put(btn, 72, 306, { z: 4, s: bi * (1 - press * .08), o: bi });
        g.put(ptr, 480 - mv * 270, 500 - mv * 158, { z: 8, o: k(5.8, 6.1), s: 1 - press * .15 });
        g.put(ring, 107, 275, { z: 5, s: .2 + hit * 1.5, o: hit && hit < 1 ? 1 - hit : 0 });
        var n = k(7.5, 8.1); g.put(ok, 316, 426 + (1 - n) * 60, { z: 70, o: n, rz: (1 - n) * 8 });
      } };
    },
    // Quellen kreisen, passende werden zur Antwort
    ring: function (g) {
      var N = 11, docs = [], core = g.add('x-doc navy', 290, 190), t1 = g.add('x-bar n', 230, 13), t2 = g.add('x-bar n', 200, 13), t3 = g.add('x-bar n', 222, 13), src = [0, 1, 2].map(function () { return g.add('x-bar b', 66, 26); });
      for (var i = 0; i < N; i++) { var d = g.add('x-doc', 84, 108); d.innerHTML = '<svg viewBox="0 0 84 108" width="84" height="108" aria-hidden="true"><path d="M12 18h38" stroke="currentColor" stroke-width="8"/><path d="M12 38h60M12 52h54M12 66h60M12 80h34" stroke="currentColor" stroke-opacity=".28" stroke-width="6"/></svg>'; docs.push(d); }
      return { D: 12, still: 10, loop: true, paint: function (k, t) {
        g.tilt.style.setProperty('transform-style', 'preserve-3d');
        docs.forEach(function (d, i) {
          var pick = [1, 5, 8].indexOf(i), a = i / N * 6.2832 + t * 6.2832 / 12, m = pick < 0 ? 0 : k(2 + pick * 1.4, 3 + pick * 1.4) * (1 - k(11, 11.8));
          var x = 238 + Math.sin(a) * 270, z = Math.cos(a) * 250 - 60, y = 226 - Math.cos(a) * 70 + Math.sin(a * 2 + i) * 10, ap = pick < 0 ? 1 : 1 - k(2.8 + pick * 1.4, 3.1 + pick * 1.4) * (1 - k(11, 11.8));
          g.put(d, x + (188 + pick * 86 - x) * m, y + (300 - y) * m, { z: z + (150 - z) * m, ry: Math.sin(a) * 38 * (1 - m), s: 1 - m * .45, o: clamp((z + 420) / 420, .25, 1) * ap });
          d.style.color = pick > -1 ? '#2563EB' : '#0B1D3A';
        });
        var e = 1 - k(11, 11.8);
        g.put(core, 135, 186, { z: 40 });
        [t1, t2, t3].forEach(function (b, i) { g.put(b, 165, 218 + i * 30, { z: 42, sx: Math.max(.001, k(3 + i * 1.4, 4 + i * 1.4) * e) }); });
        src.forEach(function (b, i) { var o = k(3 + i * 1.4, 3.4 + i * 1.4) * e; g.put(b, 165 + i * 78, 320, { z: 44, s: .6 + o * .4, o: o }); });
      } };
    },
    // Empfehlung in der KI-Antwort
    chat: function (g) {
      var q = g.add('x-q', 0, 64, 'Welcher Anbieter passt zu mir?'), box = g.add('x-doc', 470, 340), N = ['Anbieter A', 'Anbieter B', 'Dein Unternehmen'], row = N.map(function (n, i) { return g.add('x-card' + (i < 2 ? ' dim' : ' on'), 410, 66, n); }), b = [g.add('x-bar', 400, 12), g.add('x-bar', 330, 12)], c = g.add('x-pill l', 176, 44, 'deine-website.de');
      return { D: 10, still: 8, paint: function (k) {
        var a = k(.2, .8), bx = k(1.1, 1.7); g.put(q, 546 - q.offsetWidth, 30 + (1 - a) * 40, { z: 30, o: a, s: .9 + a * .1 });
        g.put(box, 14, 126 + (1 - bx) * 50, { o: bx }); b.forEach(function (e, i) { g.put(e, 46, 158 + i * 24, { z: 2, sx: Math.max(.001, k(1.7 + i * .3, 2.3 + i * .3)) }); });
        var up = k(4.6, 5.8);
        row.forEach(function (e, i) { var o = k(2.4 + i * .5, 2.9 + i * .5), y = i < 2 ? i + up : 2 - 2 * up, lift = i === 2 ? Math.sin(up * Math.PI) : 0; g.put(e, 44 + lift * 24, 214 + y * 78 + (1 - o) * 30, { z: 4 + lift * 110, o: o * (i < 2 ? 1 - up * .25 : 1), rz: -lift * 3, s: 1 + (i === 2 ? up * .05 : 0) }); });
        var s = k(6, 6.5); g.put(c, 330, 186 + (1 - s) * 20, { z: 60, o: s, s: .7 + s * .3, rz: 3 });
      } };
    },
    // Antwort, darunter klar getrennt die Anzeige
    ads: function (g) {
      var q = g.add('x-q', 0, 64, 'Welches Rad für 20 km Arbeitsweg?'), box = g.add('x-doc', 470, 176), b = [400, 370, 408, 250].map(function (w) { return g.add('x-bar', w, 12); }), ad = g.add('x-doc navy', 470, 184), lab = g.add('x-pill l', 100, 34, 'Anzeige'), h = g.add('x-txt w', 0, 0, 'Pendler-Räder testen'), pic = g.add('x-pill', 118, 118), w = [g.add('x-ring', 38, 38), g.add('x-ring', 38, 38)], l = g.add('x-bar n', 230, 11), btn = g.add('x-pill', 148, 42, 'Probefahrt');
      pic.style.background = '#BBD2FB'; pic.style.borderRadius = '14px'; w.forEach(function (e) { e.style.borderColor = '#0B1D3A'; });
      return { D: 10, still: 8, paint: function (k, t) {
        var a = k(.2, .8), bx = k(1.1, 1.7), f = k(3.8, 5), y = 330 + (1 - f) * 230, p = { z: 40 * f + Math.sin(f * Math.PI) * 60, rx: (1 - f) * -40, o: f }, up = function (z) { return { z: p.z + z, o: f }; };
        g.put(q, 546 - q.offsetWidth, 24 + (1 - a) * 40, { z: 30, o: a }); g.put(box, 14, 118 + (1 - bx) * 50, { o: bx });
        b.forEach(function (e, i) { g.put(e, 46, 152 + i * 28, { z: 2, sx: Math.max(.001, k(1.7 + i * .4, 2.3 + i * .4)) }); });
        g.put(ad, 46, y, p); g.put(pic, 74, y + 33, up(3)); g.put(w[0], 82 + Math.sin(t * 2) * 3, y + 84, up(5)); g.put(w[1], 130 + Math.sin(t * 2) * 3, y + 84, up(5));
        g.put(h, 214, y + 32, up(3)); g.put(l, 216, y + 78, up(3)); g.put(btn, 214, y + 108, Object.assign(up(6), { s: 1 + Math.sin(clamp((t - 6.4) / .5, 0, 1) * Math.PI) * .08 }));
        var s = k(5.2, 5.7); g.put(lab, 400, y - 17, { z: 90, o: s, s: .7 + s * .3 });
      } };
    },
    // Band: Vorgänge laufen durch und kommen erledigt heraus
    flow: function (g) {
      var belt = g.add('x-belt', 620, 150), T = ['E-Mail', 'Rechnung', 'Anfrage', 'Termin', 'Bericht'], it = T.map(function (n) { return g.add('x-card', 122, 92, n); }), shade = g.add('x-shade', 40, 190), gate = g.add('x-gate', 34, 200), lab = g.add('x-q', 0, 54, 'Läuft automatisch');
      it.forEach(function (e) { e.style.justifyContent = 'center'; e.style.padding = 0; }); lab.style.borderRadius = '10px';
      return { D: 12, still: 5, loop: true, paint: function (k, t) {
        g.tilt.dataset.rx = 44; g.tilt.dataset.rz = -24;
        g.put(belt, -30, 225, { z: 0 });
        it.forEach(function (e, i) {
          var u = (t / 12 + i / 5) % 1, x = -40 + u * 680, done = x > 215;
          e.classList.toggle('on', done); g.put(e, x, 254, { z: 14, rz: done ? 0 : Math.sin(i * 2.3 + 1) * 9 * (1 - clamp((x + 40) / 200, 0, 1)), o: clamp(Math.min(u, .88 - u) * 14, 0, 1) });
        });
        g.put(shade, 256, 205, { z: 24 }); g.put(gate, 259, 200, { z: 78 }); g.put(lab, 194, 150, { z: 84 });
      } };
    },
    // Eintrag klettert in der Trefferliste
    climb: function (g) {
      var N = 6, r = [], me = g.add('x-card on', 470, 70, 'deine-website.de'), n = document.createElement('span'); n.className = 'x-num'; me.insertBefore(n, me.firstChild);
      for (var i = 0; i < N - 1; i++) { var e = g.add('x-card', 470, 70), a = document.createElement('i'); a.style.cssText = 'height:13px;border-radius:3px;background:#CBD8EA;width:' + [260, 320, 220, 290, 250][i] + 'px'; e.appendChild(a); r.push(e); }
      return { D: 10, still: 8, paint: function (k) {
        var pos = 5 - 2 * k(1.8, 3) - 1 * k(3.7, 4.5) - 2 * k(5.2, 6.4), v = Math.abs(pos - Math.round(pos)) * 2, last = k(6.4, 7); n.textContent = Math.round(pos) + 1;
        r.forEach(function (e, i) { var o = k(.1 + i * .1, .7 + i * .1), y = i + ease(clamp(i + 1 - pos, 0, 1)); g.put(e, 45, 36 + y * 82 + (1 - o) * 40, { o: o * (1 - last * .3), z: -last * 40 }); });
        var o = k(.7, 1.2); g.put(me, 45 + v * 12, 36 + pos * 82 + (1 - o) * 40, { z: 20 + v * 70 + last * 50, rz: -v * 2, o: o });
      } };
    }
  };
  $$('.sv-stage').forEach(function (stage) {
    var g = build(stage), sc = S[stage.dataset.scene](g), on = false, raf = 0, t = 0, last = 0, mx = 0, my = 0, tx = 0, ty = 0;
    var size = function () { g.world.style.transform = 'scale(' + stage.clientWidth / 590 + ')'; }; size(); addEventListener('resize', size);
    var paint = function () {
      sc.paint(function (a, b) { return ease((t - a) / (b - a)); }, t);
      g.world.style.opacity = sc.loop || calm ? 1 : 1 - ease((t - sc.D + .5) / .45);
      g.tilt.style.transform = 'rotateX(' + ((+g.tilt.dataset.rx || 4) - my * 7) + 'deg) rotateY(' + (-7 + mx * 10) + 'deg) rotateZ(' + (+g.tilt.dataset.rz || 0) + 'deg)';
    };
    if (calm) { t = sc.still; paint(); return; }
    var tick = function (now) {
      raf = 0; if (!on) return;
      var dt = Math.min(.05, (now - last) / 1000); last = now; t = (t + dt) % sc.D; mx += (tx - mx) * .07; my += (ty - my) * .07;
      paint(); raf = requestAnimationFrame(tick);
    };
    paint();
    new IntersectionObserver(function (e) { on = e[e.length - 1].isIntersecting; if (on && !raf) { last = performance.now(); raf = requestAnimationFrame(tick); } }).observe(stage);
    if (fine) stage.closest('section').addEventListener('pointermove', function (e) { tx = e.clientX / innerWidth - .5; ty = e.clientY / innerHeight - .5; });
  });

  if (calm) return;
  document.documentElement.classList.add('live');

  /* ---------- Begriffe hinter dem Portrait ---------- */
  $$('.sv-words div').forEach(function (d, i) { d.animate([{ transform: 'translateX(' + (i % 2 ? -25 : 0) + '%)' }, { transform: 'translateX(' + (i % 2 ? 0 : -25) + '%)' }], { duration: 70000 + i * 6000, iterations: Infinity, direction: 'alternate' }); });

  /* ---------- Überschriften markieren ---------- */
  var io = new IntersectionObserver(function (es) { es.forEach(function (e) { if (e.isIntersecting) { io.unobserve(e.target); e.target.classList.add('go'); } }); }, { threshold: 1, rootMargin: '0px 0px -12% 0px' });
  $$('main section h2, body > section h2').forEach(function (h) {
    if (h.closest('.cta-banner, .sv-seq, .facts')) return;
    var s = document.createElement('span'); s.className = 'sel'; while (h.firstChild) s.appendChild(h.firstChild); h.appendChild(s); io.observe(s);
  });

  /* ---------- Kartenstapel und mitlaufende Linien ---------- */
  var stacks = $$('.sv-stack .detail-grid').map(function (g) { return { g: g, c: $$('.detail-card', g) }; });
  var lines = $$('.advantages-list, .process-steps').map(function (l) { return { l: l, c: $$('.advantage-item, .process-step', l), row: l.classList.contains('process-steps') }; });
  var measure = function () {
    stacks.forEach(function (s) {
      s.g.style.removeProperty('--ch'); s.h = Math.max.apply(null, s.c.map(function (c) { return c.offsetHeight; })); s.g.style.setProperty('--ch', s.h + 'px');
      s.c.forEach(function (c, i) { c.style.setProperty('--n', i); }); s.top = s.c.map(function (c) { return parseFloat(getComputedStyle(c).top); });
    });
  };
  var q = 0, draw = function () {
    q = 0; var vh = innerHeight;
    stacks.forEach(function (s) {
      var r = s.c.map(function (c) { return c.getBoundingClientRect().top; });
      s.c.forEach(function (c, i) { var n = r[i + 1], k = n === undefined ? 0 : clamp(1 - (n - s.top[i + 1]) / s.h, 0, 1); c.style.transform = k ? 'scale(' + (1 - k * .045 * Math.min(1, (s.c.length - 1 - i) / 2)) + ')' : ''; });
    });
    lines.forEach(function (o) {
      var r = o.l.getBoundingClientRect(), wide = o.row && innerWidth > 1024, p = wide ? clamp((vh * .82 - r.top) / (vh * .5), 0, 1) : clamp((vh * .62 - r.top) / r.height, 0, 1);
      o.l.style.setProperty('--p', p);
      o.c.forEach(function (c, i) { c.classList.toggle('on', wide ? p >= i / o.c.length + .02 : c.getBoundingClientRect().top < vh * .62 || p === 1); });
    });
  };
  var ask = function () { if (!q) q = requestAnimationFrame(draw); };
  measure(); draw(); addEventListener('scroll', ask, { passive: true }); addEventListener('resize', function () { measure(); ask(); });
  if (document.fonts && document.fonts.ready) document.fonts.ready.then(function () { measure(); ask(); });
})();
