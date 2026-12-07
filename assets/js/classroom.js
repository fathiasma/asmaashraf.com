/* Classroom: play an English lesson inside the page */
(function () {
  'use strict';
  var box = document.querySelector('.lesson');
  if (!box) return;
  var frame = box.querySelector('iframe'), open = box.querySelector('.lesson__open'), closeBtn = box.querySelector('.lesson__close');
  var lastFocus = null;
  function show(url) {
    lastFocus = document.activeElement;
    frame.src = url; open.href = url;
    box.classList.add('is-open'); box.setAttribute('aria-hidden', 'false');
    document.documentElement.classList.add('lesson-open');
    if (window.siteScroller) window.siteScroller.stop();
    closeBtn.focus();
  }
  function hide() {
    box.classList.remove('is-open'); box.setAttribute('aria-hidden', 'true');
    document.documentElement.classList.remove('lesson-open');
    if (window.siteScroller) window.siteScroller.start();
    setTimeout(function () { frame.src = 'about:blank'; }, 400);
    if (lastFocus) lastFocus.focus();
  }
  document.addEventListener('click', function (e) {
    var b = e.target.closest('[data-lesson]');
    if (b && b.dataset.lesson) show(b.dataset.lesson);
  });
  closeBtn.addEventListener('click', hide);
  box.addEventListener('click', function (e) { if (e.target === box) hide(); });
  document.addEventListener('keydown', function (e) { if (e.key === 'Escape' && box.classList.contains('is-open')) hide(); });
})();

/* Shop spotlight: a product page with a module picker */
(function () {
  'use strict';
  var root = document.getElementById('spot');
  if (!root) return;
  var FREE = 'https://asmaashraf24.gumroad.com/l/little-english-free';
  var M = [
    { n: '01', slug: 'module-01-greetings', t: 'Hello, friends!', d: 'Greetings and introductions', c: '#ffd23f', free: true },
    { n: '02', slug: 'module-02-numbers', t: 'Let’s count!', d: 'Numbers 1 to 20', c: '#6cc4f0', free: true },
    { n: '03', slug: 'module-03-colours-shapes', t: 'My colourful world!', d: 'Colours and shapes', c: '#ff9ec4', free: true },
    { n: '04', slug: 'module-04-alphabet', t: 'Alphabet adventure', d: 'Letters A to Z', c: '#b99cf0', free: true },
    { n: '05', slug: 'module-05-family', t: 'My family', d: 'Mum, dad, grandma & more', c: '#ffa94d', url: 'https://asmaashraf24.gumroad.com/l/little-english-module-5' },
    { n: '06', slug: 'module-06-body', t: 'My body', d: 'Head, shoulders, hands & feet', c: '#7fd49a', url: 'https://asmaashraf24.gumroad.com/l/little-english-module-6' }
  ];
  var q = function (s) { return root.querySelector(s); };
  var img = q('.spot__frame img'), frame = q('.spot__frame'), sticker = q('.spot__sticker'), blob = q('.spot__blob');
  var num = q('.spot__num'), title = q('.spot__title'), sub = q('.spot__sub'), price = q('.spot__price'), buy = q('.spot__buy'), tryBtn = q('.spot__try');
  var picker = q('.spot__picker'), current = 0, busy = false;

  M.forEach(function (m, i) {
    var b = document.createElement('button');
    b.type = 'button'; b.className = 'spot__pick'; b.setAttribute('role', 'tab');
    b.setAttribute('aria-label', 'Module ' + m.n + ': ' + m.t);
    b.style.setProperty('--c', m.c);
    b.innerHTML = '<img src="assets/img/teach-' + m.slug + '.webp" alt="" loading="lazy"><span>' + m.n + '</span>';
    b.addEventListener('click', function () { show(i); });
    picker.appendChild(b);
  });
  var picks = [].slice.call(picker.children);

  function fill(m) {
    root.style.setProperty('--c', m.c);
    img.src = 'assets/img/teach-' + m.slug + '.webp';
    img.alt = m.t + ' — animated English lesson, module ' + m.n;
    num.textContent = 'Module ' + m.n; title.textContent = m.t; sub.textContent = m.d;
    if (m.free) {
      sticker.textContent = 'Free';
      price.innerHTML = '<b>Free</b> <small>animated lesson + printable workbook</small>';
      buy.href = FREE; buy.firstChild.textContent = 'Get it free on Gumroad ↗';
      frame.dataset.lesson = tryBtn.dataset.lesson = 'teaching/' + m.slug + '.html';
      frame.classList.remove('is-locked'); tryBtn.hidden = false;
    } else {
      sticker.textContent = '$10';
      price.innerHTML = '<b>$10</b> <small>animated lesson + printable workbook</small>';
      buy.href = m.url; buy.firstChild.textContent = 'Buy on Gumroad ↗';
      frame.dataset.lesson = ''; frame.classList.add('is-locked'); tryBtn.hidden = true;
    }
    picks.forEach(function (p, k) { p.classList.toggle('is-active', k === current); p.setAttribute('aria-selected', k === current); });
  }
  function show(i) {
    if (i === current || busy) return;
    var dir = i > current ? 1 : -1; current = i;
    var parts = [frame, q('.spot__info')];
    if (!window.gsap) return fill(M[i]);
    busy = true;
    gsap.to(parts, { x: -40 * dir, opacity: 0, duration: .28, ease: 'power2.in', onComplete: function () {
      fill(M[i]);
      gsap.fromTo(frame, { x: 60 * dir, rotate: 4 * dir, opacity: 0 }, { x: 0, rotate: 0, opacity: 1, duration: .7, ease: 'expo.out' });
      gsap.fromTo(q('.spot__info'), { x: 40 * dir, opacity: 0 }, { x: 0, opacity: 1, duration: .6, delay: .08, ease: 'expo.out', onComplete: function () { busy = false; } });
    } });
    gsap.fromTo(blob, { scale: .6 }, { scale: 1, duration: .9, ease: 'elastic.out(1,.6)' });
  }
  // Paid modules open Gumroad instead of the player
  frame.addEventListener('click', function (e) { if (!frame.dataset.lesson) { e.stopImmediatePropagation(); window.open(buy.href, '_blank', 'noopener'); } }, true);
  fill(M[0]);
})();
