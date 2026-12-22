/* sky.js – leiser Sternenhimmel hinter den dunklen Flächen (Footer, Schluss-Banner, Startseite).
 * Zeichnet nur, solange die Fläche im Bild ist. Bei "Bewegung reduzieren" stehen die Sterne still.
 */
(function () {
  'use strict';
  if (!('IntersectionObserver' in window)) return;
  var calm = matchMedia('(prefers-reduced-motion: reduce)').matches, live = [], raf = 0, last = 0;
  function Sky(el) {
    var cv = document.createElement('canvas'), c = cv.getContext('2d'), W, H, S = [], fall = null, wait = 2 + Math.random() * 5, self = { el: el };
    cv.className = 'jd-sky'; cv.setAttribute('aria-hidden', 'true'); el.classList.add('has-sky'); el.insertBefore(cv, el.firstChild);
    self.size = function () {
      var d = Math.min(devicePixelRatio || 1, 2), w = el.clientWidth, h = el.clientHeight; if (w === W && h === H) return;
      W = w; H = h; cv.width = W * d; cv.height = H * d; c.setTransform(d, 0, 0, d, 0, 0);
      S = []; for (var i = 0, n = Math.min(240, W * H / 4600); i < n; i++) { var z = Math.pow(Math.random(), 3); S.push({ x: Math.random() * W, y: Math.random() * H, r: .45 + z * 1.15, a: .16 + z * .55, p: Math.random() * 7, s: .3 + Math.random() * .9, v: .6 + z * 3, b: Math.random() < .25 }); }
      self.draw(0, 0);
    };
    self.draw = function (t, dt) {
      c.clearRect(0, 0, W, H);
      // Vorbeiziehen beim Scrollen: nahe Sterne schneller als ferne
      var par = calm ? 0 : el.getBoundingClientRect().top * .05;
      S.forEach(function (s) {
        s.x -= s.v * dt; if (s.x < -2) s.x = W + 2;
        var y = ((s.y + par * s.r) % H + H) % H;
        c.globalAlpha = s.a * (calm ? 1 : .62 + .38 * Math.sin(t * s.s + s.p)); c.fillStyle = s.b ? '#9DBBFF' : '#fff';
        c.beginPath(); c.arc(s.x, y, s.r, 0, 7); c.fill();
      });
      if (!calm && (wait -= dt) < 0 && !fall) { fall = { x: W * (.35 + Math.random() * .6), y: H * Math.random() * .4, l: 1 }; }
      if (fall) {
        fall.x -= 620 * dt; fall.y += 230 * dt; fall.l -= dt * 1.5;
        if (fall.l <= 0) { fall = null; wait = 7 + Math.random() * 9; }
        else { var g = c.createLinearGradient(fall.x, fall.y, fall.x + 120, fall.y - 45); g.addColorStop(0, 'rgba(255,255,255,.8)'); g.addColorStop(1, 'rgba(255,255,255,0)'); c.globalAlpha = Math.sin(fall.l * Math.PI); c.strokeStyle = g; c.lineWidth = 1.4; c.beginPath(); c.moveTo(fall.x, fall.y); c.lineTo(fall.x + 120, fall.y - 45); c.stroke(); }
      }
      c.globalAlpha = 1;
    };
    self.size(); return self;
  }
  function tick(now) { var dt = Math.min(.05, (now - last) / 1000); last = now; live.forEach(function (s) { s.draw(now / 1000, dt); }); raf = live.length ? requestAnimationFrame(tick) : 0; }
  var all = Array.prototype.map.call(document.querySelectorAll('.h-audit, .h-stage, .h-why, .home .testimonials, .h-regions, .facts, .cta-banner, .footer'), Sky);
  if ('ResizeObserver' in window) { var ro = new ResizeObserver(function () { all.forEach(function (s) { s.size(); }); }); all.forEach(function (s) { ro.observe(s.el); }); }
  if (calm) return;
  var io = new IntersectionObserver(function (es) {
    es.forEach(function (e) { var s = all.filter(function (a) { return a.el === e.target; })[0], i = live.indexOf(s); if (e.isIntersecting && i < 0) live.push(s); if (!e.isIntersecting && i > -1) live.splice(i, 1); });
    if (live.length && !raf) { last = performance.now(); raf = requestAnimationFrame(tick); }
  });
  all.forEach(function (s) { io.observe(s.el); });
})();
