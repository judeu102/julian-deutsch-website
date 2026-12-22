/* sound.js – Musik für die ganze Seite: weite Flächen, eine Sequenz, Signale aus der Ferne.
 * Entsteht live im Browser (Web Audio): keine Musikdatei, keine Lizenz, kein externer Dienst.
 * Die Wahl gilt für den Besuch (sessionStorage), die Musik läuft auf der nächsten Seite weiter.
 */
(function () {
  'use strict';
  var AC = window.AudioContext || window.webkitAudioContext, KEY = 'jd-musik';
  var bus = window.jdSound = { ac: null, out: null, on: false }; if (!AC) return;
  var store = { get: function () { try { return +sessionStorage.getItem(KEY) || 0; } catch (e) { return 0; } }, set: function (v) { try { v ? sessionStorage.setItem(KEY, v) : sessionStorage.removeItem(KEY); } catch (e) {} } };
  var BEAT = 60 / 84, LEN = BEAT * 16, ac, master, music, wet, echo, arpF, timer, next = 0, step = 0, start = 0;
  // Em9 – Cmaj7(#11) – Am9 – D6/9: weit, offen, ein bisschen Weltraum
  var CH = [[40, [59, 62, 66, 67]], [36, [59, 64, 66, 67]], [33, [57, 60, 64, 71]], [38, [57, 59, 64, 66]]];
  var SEQ = [0, 2, 1, 3, 4, 2, 5, 3, 0, 3, 1, 4, 6, 5, 3, 2], hz = function (m) { return 440 * Math.pow(2, (m - 69) / 12); };

  function boot() {
    ac = bus.ac = new AC();
    master = ac.createGain(); master.gain.value = 0;
    var comp = ac.createDynamicsCompressor(); comp.threshold.value = -16; comp.ratio.value = 3; master.connect(comp); comp.connect(ac.destination);
    bus.out = ac.createGain(); bus.out.connect(master);
    music = ac.createGain(); music.gain.value = .5; music.connect(master);
    var c, d, i, l, n = Math.floor(ac.sampleRate * 4.5), b = ac.createBuffer(2, n, ac.sampleRate);
    for (c = 0; c < 2; c++) { d = b.getChannelData(c); l = 0; for (i = 0; i < n; i++) { l += ((Math.random() * 2 - 1) - l) * .4; d[i] = l * Math.pow(1 - i / n, 2.4); } }
    var rev = ac.createConvolver(); rev.buffer = b; wet = ac.createGain(); wet.gain.value = .85; wet.connect(rev); rev.connect(music);
    // Echo, das zwischen links und rechts springt (punktierte Achtel)
    echo = ac.createGain(); var L = ac.createDelay(2), R = ac.createDelay(2), fb = ac.createGain(), lo = ac.createBiquadFilter(), m = ac.createChannelMerger(2);
    L.delayTime.value = R.delayTime.value = BEAT * .75; fb.gain.value = .46; lo.type = 'lowpass'; lo.frequency.value = 2400;
    echo.connect(L); L.connect(R); R.connect(lo); lo.connect(fb); fb.connect(L); L.connect(m, 0, 0); R.connect(m, 0, 1); m.connect(music); m.connect(wet);
    // Filter der Sequenz öffnet und schließt sich langsam
    arpF = ac.createBiquadFilter(); arpF.type = 'lowpass'; arpF.frequency.value = 1100; arpF.Q.value = 3; arpF.connect(music); arpF.connect(echo);
    var lfo = ac.createOscillator(), lg = ac.createGain(); lfo.frequency.value = 1 / (LEN * 2.5); lg.gain.value = 650; lfo.connect(lg); lg.connect(arpF.frequency); lfo.start();
    // Fahrtwind: gefiltertes Rauschen
    var w = ac.createBufferSource(), nb = ac.createBuffer(1, ac.sampleRate * 5, ac.sampleRate), bp = ac.createBiquadFilter(), wg = ac.createGain(), lf2 = ac.createOscillator(), g2 = ac.createGain();
    d = nb.getChannelData(0); for (i = 0; i < d.length; i++) d[i] = Math.random() * 2 - 1;
    w.buffer = nb; w.loop = true; bp.type = 'bandpass'; bp.frequency.value = 520; bp.Q.value = 1.4; wg.gain.value = .012; lf2.frequency.value = .043; g2.gain.value = 330; lf2.connect(g2); g2.connect(bp.frequency); w.connect(bp); bp.connect(wg); wg.connect(music); wg.connect(wet); w.start(); lf2.start();
  }
  function osc(type, f, t, end, to, det) { var o = ac.createOscillator(); o.type = type; o.frequency.setValueAtTime(f, t); o.detune.value = det || 0; o.connect(to); o.start(t); o.stop(end); return o; }
  function pan(v) { if (!ac.createStereoPanner) return ac.createGain(); var p = ac.createStereoPanner(); p.pan.value = v; return p; }
  function pad(f, t, i) {
    var lp = ac.createBiquadFilter(), g = ac.createGain(), p = pan(-.6 + i * .4), end = t + LEN + 4;
    lp.type = 'lowpass'; lp.Q.value = .8; lp.frequency.setValueAtTime(280, t); lp.frequency.linearRampToValueAtTime(1250, t + LEN * .6); lp.frequency.linearRampToValueAtTime(320, end);
    g.gain.setValueAtTime(0, t); g.gain.linearRampToValueAtTime(.03, t + 3.5); g.gain.setValueAtTime(.03, t + LEN - 1); g.gain.linearRampToValueAtTime(0, end);
    osc('sawtooth', f, t, end, lp, -7); osc('sawtooth', f, t, end, lp, 7); lp.connect(g); g.connect(p); p.connect(music); p.connect(wet);
  }
  function tone(type, f, t, v, len, to) { var g = ac.createGain(); g.gain.setValueAtTime(0, t); g.gain.linearRampToValueAtTime(v, t + .008); g.gain.exponentialRampToValueAtTime(.0002, t + len); var o = osc(type, f, t, t + len, g); to.forEach(function (n) { g.connect(n); }); return o; }
  function plan() {
    while (next < ac.currentTime + 2) {
      var c = CH[step % 4], t = next, i, scale = c[1].concat(c[1].map(function (m) { return m + 12; })), fill = [.35, .7, 1, .8, 1, .55, .9, 1][step % 8];
      c[1].forEach(function (m, k) { pad(hz(m - 12 * (k === 0)), t + k * .2, k); });
      // Bass atmet im Takt
      var bg = ac.createGain(); bg.gain.setValueAtTime(0, t); for (i = 0; i < 4; i++) { bg.gain.linearRampToValueAtTime(.17, t + i * BEAT * 4 + .5); bg.gain.linearRampToValueAtTime(.08, t + (i + 1) * BEAT * 4 - .05); } bg.gain.linearRampToValueAtTime(0, t + LEN + .6);
      osc('sine', hz(c[0]), t, t + LEN + .7, bg); bg.connect(music);
      // Sequenz in Achteln, schwillt an und ab
      for (i = 0; i < 32; i++) { if ((i * 7 + step) % 11 === 0) continue; tone('triangle', hz(scale[SEQ[(i + step * 3) % 16]]), t + i * BEAT / 2, .06 * fill * (.55 + .45 * Math.sin(i / 32 * Math.PI)) * (i % 4 ? .75 : 1), .42, [arpF]); }
      // Signal aus der Ferne
      if (step % 2) { var at = t + BEAT * (step % 4 === 1 ? 6 : 10), o = tone('sine', hz(83), at, .035, 1.6, [echo, wet]); o.frequency.exponentialRampToValueAtTime(hz(83) * .985, at + 1.4); }
      next += LEN; step++;
    }
  }
  function play() {
    if (!ac) boot();
    if (ac.state !== 'running') ac.resume();
    if (!timer) { step = start ? Math.floor((Date.now() - start) / 1000 / LEN) : 0; next = ac.currentTime + .05; plan(); timer = setInterval(plan, 700); }
    master.gain.cancelScheduledValues(ac.currentTime); master.gain.setTargetAtTime(.85, ac.currentTime, 1.1);
  }

  var btn = document.createElement('button'); btn.type = 'button'; btn.className = 'jd-sound';
  btn.innerHTML = '<span class="jd-bars" aria-hidden="true"><i></i><i></i><i></i><i></i></span><span class="jd-lab">Musik</span>';
  var show = function () { btn.setAttribute('aria-pressed', bus.on); btn.title = bus.on ? 'Musik ausschalten' : 'Musik einschalten'; };
  var EV = ['pointerup', 'keydown', 'touchend'], armed = false;
  var on = function () { disarm(); bus.on = true; start = store.get() || Date.now(); store.set(start); mute(0); show(); play(); };
  var off = function () {
    disarm(); bus.on = false; store.set(0); mute(1); show(); if (!ac) return;
    master.gain.cancelScheduledValues(ac.currentTime); master.gain.setTargetAtTime(0, ac.currentTime, .25); clearInterval(timer); timer = 0;
    setTimeout(function () { if (!bus.on) ac.suspend(); }, 1600);
  };
  // "Aus" merkt sich der Browser auch für spätere Besuche
  function mute(v) { try { v ? localStorage.setItem(KEY, 'aus') : localStorage.removeItem(KEY); } catch (e) {} }
  function muted() { try { return localStorage.getItem(KEY) === 'aus'; } catch (e) { return false; } }
  function first(e) { if (e.target instanceof Node && btn.contains(e.target)) return; if (e.type === 'keydown' && /^(Tab|Shift|Control|Alt|Meta|Escape)$/.test(e.key)) return; on(); }
  function disarm() { if (armed) EV.forEach(function (n) { removeEventListener(n, first, true); }); armed = false; }
  btn.addEventListener('click', function () { bus.on ? off() : on(); });
  show(); document.body.appendChild(btn);

  // Von allein: sofort, wenn der Browser es zulässt, sonst mit dem ersten Klick oder Tippen.
  // Nicht bei "Bewegung reduzieren" und nicht, wenn schon einmal ausgeschaltet.
  if (!muted() && !matchMedia('(prefers-reduced-motion: reduce)').matches) {
    armed = true; EV.forEach(function (n) { addEventListener(n, first, { capture: true, passive: true }); });
    var auto = function () {
      if (!armed || document.hidden) return; var probe = ac || (boot(), ac);
      if (probe.state === 'running') return on();
      probe.onstatechange = function () { if (probe.state === 'running' && armed) on(); }; probe.resume();
    };
    var later = function () { window.requestIdleCallback ? requestIdleCallback(auto, { timeout: 1500 }) : setTimeout(auto, 400); };
    document.readyState === 'complete' ? later() : addEventListener('load', later);
  }
  document.addEventListener('visibilitychange', function () { if (ac && bus.on) document.hidden ? ac.suspend() : ac.resume(); });
})();
