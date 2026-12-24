/* Seasonal snowfall. Shows only between these dates (visitor's own calendar, both days included).
   To run it again next year, change the two dates. */
(function () {
  'use strict';
  var FROM = new Date(2026, 11, 24);          // 24 December 2026
  var UNTIL = new Date(2026, 11, 31);         // stops when 31 December begins

  function inSeason() { var now = new Date(); return now >= FROM && now < UNTIL; }
  if (!inSeason() || window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;

  var canvas = document.createElement('canvas');
  canvas.className = 'snow';
  canvas.setAttribute('aria-hidden', 'true');
  document.body.appendChild(canvas);
  var ctx = canvas.getContext('2d');
  var W, H, flakes = [], last = 0, raf = 0;

  /* Two pictures, drawn once and reused: a six-armed snowflake and a soft far-away speck.
     A pale frosty sage, so they read on both the cream and the dark green areas. */
  function picture(paint) {
    var c = document.createElement('canvas'); c.width = c.height = 96;
    var p = c.getContext('2d'); p.translate(48, 48); paint(p); return c;
  }
  var crystal = picture(function (p) {
    p.lineCap = 'round';
    [['#a9c4b8', 8]].forEach(function (pen) {
      p.strokeStyle = pen[0]; p.lineWidth = pen[1];
      p.beginPath();
      for (var a = 0; a < 6; a++) {
        p.moveTo(0, 0); p.lineTo(0, -40);
        p.moveTo(-11, -35); p.lineTo(0, -24); p.lineTo(11, -35);
        p.rotate(Math.PI / 3);
      }
      p.stroke();
    });
  });
  var speck = picture(function (p) {
    var g = p.createRadialGradient(0, 0, 0, 0, 0, 46);
    g.addColorStop(0, 'rgba(190,208,199,1)'); g.addColorStop(.4, 'rgba(190,208,199,.8)'); g.addColorStop(1, 'rgba(190,208,199,0)');
    p.fillStyle = g; p.fillRect(-48, -48, 96, 96);
  });

  function flake(anywhere) {
    var depth = Math.random();                // 0 = far, small and slow; 1 = near
    return {
      x: Math.random() * W, y: anywhere ? Math.random() * H : -20,
      pic: depth > .45 ? crystal : speck, size: depth > .45 ? 8 + depth * 14 : 5 + depth * 8, speed: 22 + depth * 42,
      sway: 8 + Math.random() * 18, phase: Math.random() * 6.28, spin: (Math.random() - .5) * .8, angle: Math.random() * 6.28, alpha: .6 + depth * .4
    };
  }
  function resize() {
    var ratio = Math.min(window.devicePixelRatio || 1, 2), oldW = W, oldH = H;
    W = window.innerWidth; H = window.innerHeight;
    canvas.width = W * ratio; canvas.height = H * ratio;
    ctx.setTransform(ratio, 0, 0, ratio, 0, 0);
    ctx.imageSmoothingQuality = 'high';
    flakes.forEach(function (f) { f.x *= W / oldW; f.y *= H / oldH; });
    var count = Math.round(Math.min(90, Math.max(32, W / 16)));
    while (flakes.length < count) flakes.push(flake(true));
    flakes.length = count;
  }
  function draw(t) {
    if (!inSeason()) { canvas.remove(); raf = 0; return; }
    var dt = Math.min((t - last) / 1000, .05); last = t;
    ctx.clearRect(0, 0, W, H);
    for (var i = 0; i < flakes.length; i++) {
      var f = flakes[i];
      f.y += f.speed * dt; f.phase += dt * .8; f.angle += f.spin * dt;
      if (f.y > H + 20) f = flakes[i] = flake(false);
      ctx.globalAlpha = f.alpha;
      ctx.save();
      ctx.translate(f.x + Math.sin(f.phase) * f.sway, f.y); ctx.rotate(f.angle);
      ctx.drawImage(f.pic, -f.size / 2, -f.size / 2, f.size, f.size);
      ctx.restore();
    }
    raf = requestAnimationFrame(draw);
  }
  function start() { if (!raf && canvas.isConnected) { last = performance.now(); raf = requestAnimationFrame(draw); } }

  window.addEventListener('resize', resize);
  document.addEventListener('visibilitychange', function () {
    if (document.hidden) { cancelAnimationFrame(raf); raf = 0; } else start();
  });
  resize();
  start();
})();
