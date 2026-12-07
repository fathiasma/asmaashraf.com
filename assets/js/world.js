/* =========================================================
   "Enter the World" — a 3D scroll journey through Asma's art.
   Three.js is loaded only when the visitor gets close.
   ========================================================= */
(function () {
  'use strict';
  var section = document.querySelector('.world');
  if (!section) return;
  var reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  var hasGSAP = window.gsap && window.ScrollTrigger;
  var canWebGL = (function () { try { var c = document.createElement('canvas'); return !!(c.getContext('webgl') || c.getContext('experimental-webgl')); } catch (e) { return false; } })();
  if (reduce || !hasGSAP || !canWebGL) { section.remove(); return; }

  var DATA = window.SITE_DATA;
  var isMobile = window.matchMedia('(max-width: 700px)').matches;
  var picks = DATA.work.map(function (w, i) { return { w: w, i: i }; }).filter(function (p) { return !p.w.v; });
  // A curated route: mix brand, impact and characters along the path
  var route = picks.filter(function (p, k) { return k % (isMobile ? 2 : 1) === 0; }).slice(0, isMobile ? 16 : 28);
  var GAP = 5.2;                         // distance between artworks along the path
  var LENGTH = route.length * GAP + 6;   // total flight distance

  var progress = 0, velocity = 0;
  var chapters = [].slice.call(section.querySelectorAll('.world__chapter'));
  var bar = section.querySelector('.world__bar span');
  var intro = section.querySelector('.world__intro');

  /* Pin + scroll progress (created immediately so layout never jumps) */
  var pinST = ScrollTrigger.create({
    trigger: section, start: 'top top', end: '+=' + (isMobile ? 380 : 520) + '%', pin: true, scrub: true,
    onUpdate: function (s) {
      velocity = s.getVelocity() / 4000;
      progress = s.progress;
      if (bar) bar.style.transform = 'scaleX(' + progress + ')';
      if (intro) { intro.style.opacity = Math.max(0, 1 - progress * 9); intro.style.transform = 'translateY(' + (-progress * 400) + 'px)'; }
      chapters.forEach(function (c) {
        var a = parseFloat(c.dataset.at), d = Math.abs(progress - a);
        c.style.opacity = Math.max(0, 1 - d * 9);
        c.style.transform = "translateY(" + ((progress - a) * -120) + "px)";
      });
      if (s.progress > .98) window.dispatchEvent(new CustomEvent('game', { detail: 'world-done' }));
    }
  });
  ScrollTrigger.sort(); ScrollTrigger.refresh();

  /* Lazy-load Three.js */
  var loading = false;
  ScrollTrigger.create({ trigger: section, start: 'top 250%', once: true, onEnter: load });
  function load() {
    if (loading) return; loading = true;
    var s = document.createElement('script');
    s.src = 'https://cdnjs.cloudflare.com/ajax/libs/three.js/r128/three.min.js';
    s.onload = init; s.onerror = function () { section.classList.add('world--fallback'); };
    document.head.appendChild(s);
  }

  function init() {
    var THREE = window.THREE;
    var canvas = section.querySelector('.world__canvas');
    var renderer = new THREE.WebGLRenderer({ canvas: canvas, antialias: !isMobile, alpha: false, powerPreference: 'high-performance' });
    renderer.setPixelRatio(Math.min(window.devicePixelRatio, isMobile ? 1.5 : 2));
    renderer.setClearColor(0x07110c, 1);
    var scene = new THREE.Scene();
    scene.fog = new THREE.FogExp2(0x07110c, 0.075);
    var camera = new THREE.PerspectiveCamera(isMobile ? 70 : 55, 1, 0.1, 80);

    /* Artwork planes with a shader that bends with scroll speed */
    var loader = new THREE.TextureLoader();
    var planes = [];
    var vert = [
      'uniform float uBend; uniform float uHover; varying vec2 vUv; varying float vDepth;',
      'void main(){ vUv = uv; vec3 p = position;',
      ' p.z += sin(uv.x * 3.14159) * uBend * 0.9 + sin(uv.y * 3.14159) * uHover * 0.15;',
      ' vec4 mv = modelViewMatrix * vec4(p, 1.0); vDepth = -mv.z;',
      ' gl_Position = projectionMatrix * mv; }'
    ].join('\n');
    var frag = [
      'uniform sampler2D uMap; uniform float uAlpha; uniform float uHover; varying vec2 vUv; varying float vDepth;',
      'void main(){ vec2 uv = vUv; vec4 c = texture2D(uMap, uv);',
      ' float edge = smoothstep(0.0, 0.02, uv.x) * smoothstep(0.0, 0.02, uv.y) * smoothstep(0.0, 0.02, 1.0-uv.x) * smoothstep(0.0, 0.02, 1.0-uv.y);',
      ' c.rgb += uHover * 0.08;',
      ' float fogF = 1.0 - exp(-0.0056 * vDepth * vDepth);',
      ' c.rgb = mix(c.rgb, vec3(0.027, 0.067, 0.047), fogF);',
      ' gl_FragColor = vec4(c.rgb, uAlpha * edge);',
      '}'
    ].join('\n');

    route.forEach(function (p, k) {
      var w = p.w, aspect = (w.w || 4) / (w.h || 5);
      var h = isMobile ? 2.2 : 2.6, wd = h * aspect;
      var uniforms = { uMap: { value: null }, uAlpha: { value: 0 }, uBend: { value: 0 }, uHover: { value: 0 } };
      var mat = new THREE.ShaderMaterial({ uniforms: uniforms, vertexShader: vert, fragmentShader: frag, transparent: true, side: THREE.DoubleSide });
      var mesh = new THREE.Mesh(new THREE.PlaneGeometry(wd, h, 24, 24), mat);
      var side = k % 2 === 0 ? -1 : 1;
      var spread = isMobile ? .7 : 2.5;
      mesh.position.set(side * (spread + Math.random() * (isMobile ? .35 : .8)), (Math.random() - .5) * 1.4, -k * GAP - 4);
      mesh.rotation.y = -side * (isMobile ? .25 : .38);
      mesh.userData = { index: p.i, baseY: mesh.position.y, phase: Math.random() * 6.28, hover: 0 };
      loader.load('assets/img/' + w.img + '.webp', function (t) {
        t.minFilter = THREE.LinearFilter; t.generateMipmaps = false;
        if ('encoding' in t) t.encoding = THREE.sRGBEncoding;
        mat.uniforms.uMap.value = t;
        gsap.to(mat.uniforms.uAlpha, { value: 1, duration: 1.2 });
      });
      scene.add(mesh); planes.push(mesh);
    });

    /* Fireflies / pollen */
    var COUNT = isMobile ? 500 : 1400;
    var geo = new THREE.BufferGeometry(), pos = new Float32Array(COUNT * 3), seed = new Float32Array(COUNT);
    for (var i = 0; i < COUNT; i++) {
      pos[i * 3] = (Math.random() - .5) * 14;
      pos[i * 3 + 1] = (Math.random() - .5) * 8;
      pos[i * 3 + 2] = -Math.random() * (LENGTH + 10) + 6;
      seed[i] = Math.random();
    }
    geo.setAttribute('position', new THREE.BufferAttribute(pos, 3));
    geo.setAttribute('aSeed', new THREE.BufferAttribute(seed, 1));
    var pMat = new THREE.ShaderMaterial({
      transparent: true, depthWrite: false, blending: THREE.AdditiveBlending,
      uniforms: { uTime: { value: 0 }, uPR: { value: renderer.getPixelRatio() } },
      vertexShader: 'attribute float aSeed; uniform float uTime; uniform float uPR; varying float vS;\nvoid main(){ vS=aSeed; vec3 p=position; p.y += sin(uTime*.6 + aSeed*20.)*.25; p.x += cos(uTime*.4 + aSeed*12.)*.2;\n vec4 mv = modelViewMatrix*vec4(p,1.); gl_PointSize = (6. + aSeed*10.) * uPR * (4. / -mv.z); gl_Position = projectionMatrix*mv; }',
      fragmentShader: 'varying float vS; uniform float uTime;\nvoid main(){ float d = length(gl_PointCoord-.5); float a = smoothstep(.5,.0,d); float tw = .55+.45*sin(uTime*2.+vS*40.);\n vec3 col = mix(vec3(.85,.95,.42), vec3(.91,.69,.29), vS); gl_FragColor = vec4(col, a*tw*.8); }'
    });
    scene.add(new THREE.Points(geo, pMat));

    /* Ground glow plane for depth */
    var ground = new THREE.Mesh(new THREE.PlaneGeometry(40, LENGTH + 20), new THREE.MeshBasicMaterial({ color: 0x0f2a1b, transparent: true, opacity: .55 }));
    ground.rotation.x = -Math.PI / 2; ground.position.set(0, -2.6, -LENGTH / 2); scene.add(ground);

    /* Interaction */
    var mouse = new THREE.Vector2(-9, -9), look = { x: 0, y: 0 };
    var ray = new THREE.Raycaster(), hovered = null;
    canvas.addEventListener('pointermove', function (e) {
      var r = canvas.getBoundingClientRect();
      mouse.x = ((e.clientX - r.left) / r.width) * 2 - 1;
      mouse.y = -((e.clientY - r.top) / r.height) * 2 + 1;
    });
    canvas.addEventListener('pointerleave', function () { mouse.set(-9, -9); });
    canvas.addEventListener('click', function () {
      if (hovered) window.dispatchEvent(new CustomEvent('open-work', { detail: hovered.userData.index }));
    });

    function resize() {
      var w = section.clientWidth, h = section.clientHeight;
      renderer.setSize(w, h, false);
      camera.aspect = w / h; camera.updateProjectionMatrix();
    }
    window.addEventListener('resize', resize); resize();

    var visible = false;
    function checkVisible() { var y = pinST.scroll(), vh = window.innerHeight; visible = y > pinST.start - vh && y < pinST.end + vh; }

    var clock = new THREE.Clock(), camZ = 4, bend = 0;
    var cursorEl = document.querySelector('.cursor'), cursorLabel = document.querySelector('.cursor__label');
    function tick() {
      requestAnimationFrame(tick);
      checkVisible();
      if (!visible) return;
      var t = clock.getElapsedTime();
      var targetZ = 4 - progress * LENGTH;
      camZ += (targetZ - camZ) * .08;
      var tx = mouse.x > -2 ? mouse.x : 0, ty = mouse.y > -2 ? mouse.y : 0;
      look.x += (tx - look.x) * .04;
      look.y += (ty - look.y) * .04;
      camera.position.set(Math.sin(t * .3) * .25 + look.x * .6, Math.cos(t * .25) * .15 + look.y * .35, camZ);
      camera.lookAt(look.x * 1.2, look.y * .6, camZ - 8);
      bend += (Math.max(-1.2, Math.min(1.2, velocity)) - bend) * .1;
      velocity *= .92;

      ray.setFromCamera(mouse, camera);
      var hit = mouse.x > -2 ? ray.intersectObjects(planes)[0] : null;
      var nowHover = hit && hit.distance < 14 ? hit.object : null;
      if (nowHover !== hovered) {
        hovered = nowHover;
        if (cursorEl) { cursorEl.classList.toggle('is-label', !!hovered); cursorLabel.textContent = hovered ? 'View' : ''; }
        canvas.style.cursor = hovered ? 'pointer' : '';
      }
      planes.forEach(function (m) {
        var u = m.material.uniforms, d = m.userData;
        d.hover += ((m === hovered ? 1 : 0) - d.hover) * .12;
        u.uHover.value = d.hover; u.uBend.value = bend;
        m.position.y = d.baseY + Math.sin(t * .8 + d.phase) * .12;
        var s = 1 + d.hover * .08; m.scale.set(s, s, 1);
      });
      pMat.uniforms.uTime.value = t;
      renderer.render(scene, camera);
    }
    section.classList.add('is-ready');
    tick();
  }
})();
