/* =========================================================
   Game layer: Explorer XP, achievements and UI sound effects.
   Sounds are synthesised with Web Audio (no audio files) and
   are OFF until the visitor turns them on.
   ========================================================= */
(function () {
  'use strict';
  var $ = function (s) { return document.querySelector(s); };
  var store = {
    get: function (k) { try { return localStorage.getItem(k); } catch (e) { return null; } },
    set: function (k, v) { try { localStorage.setItem(k, v); } catch (e) {} }
  };

  /* ---------------- Sound ---------------- */
  var ctx = null, soundOn = store.get('aa-sound') === 'on';
  var btn = $('.sound-toggle');
  function ac() {
    if (!ctx) { var A = window.AudioContext || window.webkitAudioContext; if (!A) return null; ctx = new A(); }
    if (ctx.state === 'suspended') ctx.resume();
    return ctx;
  }
  function tone(freq, dur, type, vol, when) {
    if (!soundOn) return; var c = ac(); if (!c) return;
    var t = c.currentTime + (when || 0), o = c.createOscillator(), g = c.createGain();
    o.type = type || 'sine'; o.frequency.setValueAtTime(freq, t);
    g.gain.setValueAtTime(0, t); g.gain.linearRampToValueAtTime(vol || .05, t + .008);
    g.gain.exponentialRampToValueAtTime(.0001, t + dur);
    o.connect(g).connect(c.destination); o.start(t); o.stop(t + dur + .02);
  }
  function whoosh() {
    if (!soundOn) return; var c = ac(); if (!c) return;
    var len = c.sampleRate * .45, buf = c.createBuffer(1, len, c.sampleRate), d = buf.getChannelData(0);
    for (var i = 0; i < len; i++) d[i] = (Math.random() * 2 - 1) * Math.pow(1 - i / len, 2);
    var src = c.createBufferSource(), f = c.createBiquadFilter(), g = c.createGain(), t = c.currentTime;
    src.buffer = buf; f.type = 'bandpass'; f.Q.value = 1.2;
    f.frequency.setValueAtTime(400, t); f.frequency.exponentialRampToValueAtTime(2400, t + .35);
    g.gain.value = .07; src.connect(f).connect(g).connect(c.destination); src.start(t);
  }
  var sfx = {
    hover: function () { tone(1400, .05, 'sine', .018); },
    click: function () { tone(660, .07, 'triangle', .05); tone(990, .09, 'triangle', .04, .05); },
    chime: function () { [523, 659, 784, 1047].forEach(function (f, i) { tone(f, .35, 'sine', .045, i * .09); }); },
    xp: function () { tone(880, .08, 'square', .015); },
    whoosh: whoosh
  };
  function renderSound() {
    if (!btn) return;
    btn.setAttribute('aria-pressed', soundOn);
    btn.classList.toggle('is-on', soundOn);
    btn.querySelector('.sound-toggle__label').textContent = soundOn ? 'Sound on' : 'Sound off';
  }
  if (btn) btn.addEventListener('click', function () {
    soundOn = !soundOn; store.set('aa-sound', soundOn ? 'on' : 'off'); renderSound();
    if (soundOn) sfx.chime();
  });
  renderSound();

  var lastHover = 0;
  document.addEventListener('mouseover', function (e) {
    var el = e.target.closest('a, button, .tile, .film, .reel, .post, .choice');
    if (!el || el.contains(e.relatedTarget)) return;
    var now = performance.now(); if (now - lastHover < 60) return; lastHover = now; sfx.hover();
  });
  document.addEventListener('click', function (e) { if (e.target.closest('a, button, .choice')) sfx.click(); });

  /* ---------------- XP & achievements ---------------- */
  var xp = 0, MAX = 100, done = {};
  var fill = $('.xp__fill'), num = $('.xp__num'), toasts = $('.toasts');
  var BADGES = {
    first:    { t: 'Welcome, explorer', d: 'You entered the story.' },
    explorer: { t: 'Explorer', d: 'Visited 6 scenes.' },
    curator:  { t: 'Curator', d: 'Opened 3 artworks.' },
    filmbuff: { t: 'Film buff', d: 'Played a film.' },
    painter:  { t: 'Painter', d: 'Drew with the artwork trail.' },
    world:    { t: 'World traveller', d: 'Flew through the whole 3D world.' },
    reader:   { t: 'Reader', d: 'Visited the Journal.' },
    complete: { t: 'Story unlocked', d: "You've seen it all. Ready to make yours?", cta: true }
  };
  function addXP(n) {
    if (xp >= MAX) return;
    xp = Math.min(MAX, xp + n); sfx.xp();
    if (fill) fill.style.transform = 'scaleX(' + xp / MAX + ')';
    if (num) num.textContent = String(xp).padStart(3, '0');
    if (xp >= MAX) unlock('complete');
  }
  function unlock(id) {
    if (done[id]) return; done[id] = true;
    var b = BADGES[id]; if (!b || !toasts) return;
    var el = document.createElement('div');
    el.className = 'toast'; el.setAttribute('role', 'status');
    el.innerHTML = '<span class="toast__badge" aria-hidden="true">✦</span><div><small>Achievement unlocked</small><b></b><p></p>' +
      (b.cta ? '<a href="book.html" class="toast__cta">Book a call →</a>' : '') + '</div>';
    el.querySelector('b').textContent = b.t; el.querySelector('p').textContent = b.d;
    toasts.appendChild(el);
    sfx.chime();
    requestAnimationFrame(function () { el.classList.add('is-in'); });
    setTimeout(function () { el.classList.remove('is-in'); setTimeout(function () { el.remove(); }, 600); }, b.cta ? 9000 : 4200);
    if (b.cta) { var a = el.querySelector('a'); a.addEventListener('click', function (e) { var t = document.getElementById('book'); if (!t) return; e.preventDefault(); if (window.siteScroller) window.siteScroller.scrollTo(t, { offset: -20 }); else t.scrollIntoView(); }); }
  }

  /* Scenes visited */
  var scenes = {}, sceneCount = 0;
  if ('IntersectionObserver' in window) {
    var io = new IntersectionObserver(function (entries) {
      entries.forEach(function (en) {
        if (!en.isIntersecting) return;
        var name = en.target.dataset.scene;
        if (scenes[name]) return; scenes[name] = true; sceneCount++;
        if (sceneCount > 1) sfx.whoosh();
        addXP(5);
        if (sceneCount === 2) unlock('first');
        if (sceneCount === 6) unlock('explorer');
        if (name === 'The Journal') unlock('reader');
      });
    }, { threshold: .35 });
    [].forEach.call(document.querySelectorAll('[data-scene]'), function (s) { io.observe(s); });
  }

  /* Opening artworks & films */
  var opened = 0, films = 0;
  document.addEventListener('click', function (e) {
    if (e.target.closest('.tile')) { opened++; addXP(4); if (opened === 3) unlock('curator'); }
    if (e.target.closest('.film, .reel')) { films++; addXP(8); unlock('filmbuff'); }
  });
  window.addEventListener('open-work', function () { opened++; addXP(4); if (opened === 3) unlock('curator'); });

  /* Trail & 3D world */
  var trailN = 0, zone = $('.interlude');
  if (zone) zone.addEventListener('pointermove', function () { if (++trailN === 40) { addXP(8); unlock('painter'); } });
  window.addEventListener('game', function (e) { if (e.detail === 'world-done' && !done.world) { addXP(10); unlock('world'); } });
})();
