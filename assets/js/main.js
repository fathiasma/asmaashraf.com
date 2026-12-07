/* =========================================================
   Asma Ashraf — Portfolio interactions
   ========================================================= */
(function () {
  'use strict';

  /* ---------- Settings you may want to change ---------- */
  var BOOKING_EMAIL = 'asmaashraf584@gmail.com';   // where booking requests are sent
  var HOME_TZ = 'Asia/Colombo';                    // your time zone (Sri Lanka, UTC+5:30)
  var HOME_OFFSET_MIN = 330;                       // UTC offset of HOME_TZ in minutes
  var WORK_DAYS = [1, 2, 3, 4, 5, 6];              // 0=Sun … 6=Sat
  var SLOT_START = 10 * 60, SLOT_END = 18 * 60;    // 10:00 – 18:00 your time
  var SLOT_MINUTES = 30;
  var MIN_NOTICE_HOURS = 18;
  var BOOK_DAYS_AHEAD = 60;

  var $ = function (s, c) { return (c || document).querySelector(s); };
  var $$ = function (s, c) { return Array.prototype.slice.call((c || document).querySelectorAll(s)); };
  var DATA = window.SITE_DATA || { work: [], films: [], reels: [] };
  var reduceMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  var finePointer = window.matchMedia('(hover: hover) and (pointer: fine)').matches;
  var hasGSAP = typeof window.gsap !== 'undefined' && typeof window.ScrollTrigger !== 'undefined';
  var lenis = null;

  if ($('#year')) $('#year').textContent = new Date().getFullYear();

  /* =========================================================
     1. Build content from data.js
     ========================================================= */
  var grid = $('#grid');
  if (grid) DATA.work.forEach(function (w, i) {
    var b = document.createElement('button');
    b.className = 'tile reveal';
    b.type = 'button';
    b.dataset.cat = w.cat + (w.isClient ? ' client' : '');
    b.dataset.index = i;
    b.dataset.cursor = 'View';
    b.setAttribute('aria-label', w.title + ' — ' + w.client);
    if (w.v) { b.classList.add('tile--video'); b.dataset.cursor = 'Play'; }
    var src = w.v ? 'assets/video/' + w.v + '.webp' : 'assets/img/' + w.img + '.webp';
    b.innerHTML = (w.isClient ? '<span class="tile__client">Client' + (w.v ? ' · Video' : '') + '</span>' : '') + '<img src="' + src + '" alt="' + esc(w.title) + '"' + (w.w ? ' width="' + w.w + '" height="' + w.h + '"' : '') + ' loading="lazy" decoding="async" />' +
      (w.v ? '<video muted loop playsinline preload="none" data-src="assets/video/' + w.v + '-preview.mp4"></video><span class="tile__play" aria-hidden="true">▶</span>' : '') +
      '<span class="tile__info"><small>' + esc(w.client) + '</small><b>' + esc(w.title) + '</b></span>';
    grid.appendChild(b);
  });

  function videoCard(item, cls, group, i) {
    var b = document.createElement('button');
    b.type = 'button';
    b.className = cls;
    b.dataset.group = group;
    b.dataset.index = i;
    b.dataset.cursor = 'Play';
    b.setAttribute('aria-label', 'Play ' + item.title);
    b.innerHTML =
      '<img src="assets/video/' + item.v + '.webp" alt="" loading="lazy" decoding="async" />' +
      '<video muted loop playsinline preload="none" data-src="assets/video/' + item.v + '-preview.mp4"></video>' +
      '<span class="film__info"><span><small>' + esc(item.meta) + '</small><b>' + esc(item.title) + '</b></span><span class="play" aria-hidden="true">▶</span></span>';
    return b;
  }
  var track = $('#filmsTrack');
  if (track) {
    var countEl = document.createElement('div');
    countEl.className = 'films__count';
    countEl.setAttribute('aria-hidden', 'true');
    countEl.textContent = String(DATA.films.length).padStart(2, '0') + ' films';
    track.appendChild(countEl);
    DATA.films.forEach(function (f, i) {
      track.appendChild(videoCard(f, 'film ' + (f.portrait ? 'film--port' : 'film--land'), 'films', i));
    });
  }
  var cfGrid = $('#clientFilms');
  if (cfGrid && DATA.clientFilms) DATA.clientFilms.forEach(function (f, i) { cfGrid.appendChild(videoCard(f, 'reel reveal', 'clientFilms', i)); });
  var reelsGrid = $('#reelsGrid');
  if (reelsGrid) DATA.reels.forEach(function (r, i) { reelsGrid.appendChild(videoCard(r, 'reel reveal', 'reels', i)); });

  /* Substack posts */
  var postsEl = $('#posts');
  if (postsEl && DATA.posts) {
    DATA.posts.forEach(function (p) {
      var a = document.createElement('a');
      a.className = 'post reveal'; a.href = p.url; a.target = '_blank'; a.rel = 'noopener';
      a.dataset.cursor = 'Read';
      var d = new Date(p.date + 'T00:00:00');
      a.innerHTML = '<div class="post__img"><img src="assets/img/' + p.img + '.webp" alt="" loading="lazy" decoding="async" /></div>' +
        '<span class="post__date">' + d.toLocaleDateString('en-GB', { day: 'numeric', month: 'short', year: 'numeric' }) + '</span>' +
        '<h3>' + esc(p.title) + '</h3>';
      postsEl.appendChild(a);
    });
  }

  function esc(s) { return String(s).replace(/[&<>"']/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]; }); }

  /* Preview videos: load + play only when on screen */
  var vidObserver = 'IntersectionObserver' in window ? new IntersectionObserver(function (entries) {
    entries.forEach(function (e) {
      var v = e.target;
      if (e.isIntersecting) {
        if (!v.src) { v.src = v.dataset.src; }
        var p = v.play(); if (p && p.catch) p.catch(function () {});
      } else if (!v.paused) { v.pause(); }
    });
  }, { rootMargin: '200px 200px' }) : null;
  if (!reduceMotion && vidObserver) $$('.film video, .reel video, .tile video').forEach(function (v) { vidObserver.observe(v); });

  /* =========================================================
     2. Work filters
     ========================================================= */
  $$('.filter').forEach(function (btn) {
    btn.addEventListener('click', function () {
      var f = btn.dataset.filter;
      $$('.filter').forEach(function (b) { b.classList.toggle('is-active', b === btn); b.setAttribute('aria-selected', b === btn); });
      var tiles = $$('.tile');
      var show = function () {
        tiles.forEach(function (t) { t.classList.toggle('is-hidden', !(f === 'all' || t.dataset.cat.split(' ').indexOf(f) > -1)); });
        if (hasGSAP) {
          var vis = tiles.filter(function (t) { return !t.classList.contains('is-hidden'); });
          gsap.fromTo(vis, { opacity: 0, y: 30 }, { opacity: 1, y: 0, duration: .6, stagger: .03, ease: 'power3.out', overwrite: true });
          ScrollTrigger.refresh();
        }
      };
      if (hasGSAP && !reduceMotion) gsap.to(tiles, { opacity: 0, y: 20, duration: .25, onComplete: show, overwrite: true });
      else show();
    });
  });

  /* =========================================================
     3. Lightbox (images + videos)
     ========================================================= */
  var lb = $('#lightbox'), lbStage = $('.lightbox__stage', lb), lbCap = $('.lightbox__caption', lb);
  var lbList = [], lbIndex = 0, lastFocus = null;

  function openLightbox(list, index) {
    lbList = list; lbIndex = index; lastFocus = document.activeElement;
    renderLightbox();
    lb.classList.add('is-open'); lb.setAttribute('aria-hidden', 'false');
    if (lenis) lenis.stop();
    document.body.style.overflow = 'hidden';
    $('.lightbox__close', lb).focus();
  }
  function renderLightbox() {
    var it = lbList[lbIndex];
    lbStage.innerHTML = '';
    var el;
    if (it.type === 'video') {
      el = document.createElement('video');
      el.src = it.src; el.poster = it.poster; el.controls = true; el.autoplay = true; el.playsInline = true;
    } else {
      el = document.createElement('img');
      el.src = it.src; el.alt = it.caption;
    }
    lbStage.appendChild(el);
    lbCap.textContent = it.caption + '  ·  ' + (lbIndex + 1) + ' / ' + lbList.length;
    if (hasGSAP && !reduceMotion) gsap.fromTo(el, { opacity: 0, scale: .96 }, { opacity: 1, scale: 1, duration: .5, ease: 'power3.out' });
  }
  function closeLightbox() {
    lb.classList.remove('is-open'); lb.setAttribute('aria-hidden', 'true');
    setTimeout(function () { lbStage.innerHTML = ''; }, 300);
    if (lenis) lenis.start();
    document.body.style.overflow = '';
    if (lastFocus) lastFocus.focus();
  }
  function stepLightbox(d) { lbIndex = (lbIndex + d + lbList.length) % lbList.length; renderLightbox(); }
  $('.lightbox__close', lb).addEventListener('click', closeLightbox);
  $('.lightbox__arrow--prev', lb).addEventListener('click', function () { stepLightbox(-1); });
  $('.lightbox__arrow--next', lb).addEventListener('click', function () { stepLightbox(1); });
  lb.addEventListener('click', function (e) { if (e.target === lb) closeLightbox(); });
  document.addEventListener('keydown', function (e) {
    if (!lb.classList.contains('is-open')) return;
    if (e.key === 'Escape') closeLightbox();
    if (e.key === 'ArrowLeft') stepLightbox(-1);
    if (e.key === 'ArrowRight') stepLightbox(1);
  });

  if (grid) grid.addEventListener('click', function (e) {
    var t = e.target.closest('.tile'); if (!t) return;
    var vis = $$('.tile').filter(function (x) { return !x.classList.contains('is-hidden'); });
    var list = vis.map(function (x) { var w = DATA.work[x.dataset.index]; return w.v ? { type: 'video', src: 'assets/video/' + w.v + '.mp4', poster: 'assets/video/' + w.v + '.webp', caption: w.title + ' — ' + w.client } : { type: 'img', src: 'assets/img/' + w.img + '.webp', caption: w.title + ' — ' + w.client }; });
    openLightbox(list, vis.indexOf(t));
  });
  /* Artwork clicked inside the 3D world */
  window.addEventListener('open-work', function (e) {
    var imgs = DATA.work.filter(function (w) { return !w.v; });
    var list = imgs.map(function (w) { return { type: 'img', src: 'assets/img/' + w.img + '.webp', caption: w.title + ' — ' + w.client }; });
    openLightbox(list, Math.max(0, imgs.indexOf(DATA.work[+e.detail || 0])));
  });

  function videoList(group) {
    return DATA[group].map(function (f) { return { type: 'video', src: 'assets/video/' + f.v + '.mp4', poster: 'assets/video/' + f.v + '.webp', caption: f.title }; });
  }
  var dragMoved = false;
  document.addEventListener('click', function (e) {
    var c = e.target.closest('.film, .reel'); if (!c || dragMoved) return;
    openLightbox(videoList(c.dataset.group), +c.dataset.index);
  });

  /* =========================================================
     4. Mobile menu
     ========================================================= */
  var toggle = $('.nav__toggle');
  function setMenu(open) {
    document.body.classList.toggle('menu-open', open);
    toggle.setAttribute('aria-expanded', open);
    $('#mobile-menu').setAttribute('aria-hidden', !open);
    if (lenis) open ? lenis.stop() : lenis.start();
  }
  toggle.addEventListener('click', function () { setMenu(!document.body.classList.contains('menu-open')); });
  $$('#mobile-menu a').forEach(function (a) { a.addEventListener('click', function () { setMenu(false); }); });

  /* Smooth anchor links */
  $$('a[href^="#"]').forEach(function (a) {
    a.addEventListener('click', function (e) {
      var id = a.getAttribute('href');
      var target = id === '#top' ? document.body : $(id);
      if (!target) return;
      e.preventDefault();
      if (a.dataset.service && window.__preselect) window.__preselect(a.dataset.service);
      if (lenis) lenis.scrollTo(id === '#top' ? 0 : target, { offset: -20, duration: 1.4 });
      else target.scrollIntoView({ behavior: reduceMotion ? 'auto' : 'smooth' });
    });
  });

  /* =========================================================
     5. Booking
     ========================================================= */
  var form = $('#booking');
  if (form) (function () {
  var state = { step: 1, date: null, slot: null, viewMonth: null };
  var stepTabs = $$('.booking__steps span');

  function goStep(n) {
    state.step = n;
    $$('.bstep', form).forEach(function (s) { s.classList.toggle('is-active', +s.dataset.step === n); });
    stepTabs.forEach(function (t, i) { t.classList.toggle('is-active', i === n - 1); t.classList.toggle('is-done', i < n - 1); });
    $$('.booking__err', form).forEach(function (e) { e.textContent = ''; });
    if (n === 3) $('.booking__summary', form).innerHTML = summaryHTML();
    if (lenis && window.innerWidth < 900) lenis.scrollTo(form, { offset: -90 });
  }
  function err(msg) { var e = $('.bstep.is-active .booking__err', form); if (e) e.textContent = msg; }
  function selectedService() { var r = $('input[name="service"]:checked', form); return r ? r.value : ''; }
  function preselectService(v) {
    var r = $$('input[name="service"]', form).filter(function (x) { return x.value === v; })[0];
    if (r) { r.checked = true; if (state.step === 1) setTimeout(function () { goStep(2); }, 900); }
  }

  $$('[data-next]', form).forEach(function (b) {
    b.addEventListener('click', function () {
      if (state.step === 1 && !selectedService()) return err('Please choose a service.');
      if (state.step === 2 && !state.slot) return err(state.date ? 'Please choose a time.' : 'Please choose a date and time.');
      goStep(state.step + 1);
    });
  });
  $$('[data-prev]', form).forEach(function (b) { b.addEventListener('click', function () { goStep(state.step - 1); }); });

  /* Calendar — dates are your (home time-zone) working days */
  var userTZ = (Intl.DateTimeFormat().resolvedOptions().timeZone || 'your time zone');
  $('.tz', form).textContent = 'Shown in your time zone (' + userTZ.replace(/_/g, ' ') + ')';
  var today = homeToday();
  state.viewMonth = new Date(today.y, today.m, 1);

  function homeToday() {
    var now = new Date(Date.now() + HOME_OFFSET_MIN * 60000);
    return { y: now.getUTCFullYear(), m: now.getUTCMonth(), d: now.getUTCDate() };
  }
  function slotUTC(y, m, d, minutes) { return new Date(Date.UTC(y, m, d, 0, minutes - HOME_OFFSET_MIN)); }
  function daySlots(y, m, d) {
    var out = [], minTime = Date.now() + MIN_NOTICE_HOURS * 3600000;
    for (var t = SLOT_START; t + SLOT_MINUTES <= SLOT_END; t += SLOT_MINUTES) {
      var dt = slotUTC(y, m, d, t);
      if (dt.getTime() >= minTime) out.push(dt);
    }
    return out;
  }
  function renderCal() {
    var vm = state.viewMonth, y = vm.getFullYear(), m = vm.getMonth();
    $('.cal__title', form).textContent = vm.toLocaleDateString(undefined, { month: 'long', year: 'numeric' });
    var days = $('.cal__days', form); days.innerHTML = '';
    var first = (new Date(y, m, 1).getDay() + 6) % 7;
    var count = new Date(y, m + 1, 0).getDate();
    var todayUTC = Date.UTC(today.y, today.m, today.d);
    var maxUTC = todayUTC + BOOK_DAYS_AHEAD * 86400000;
    for (var i = 0; i < first; i++) days.appendChild(document.createElement('span'));
    for (var d = 1; d <= count; d++) {
      var b = document.createElement('button');
      b.type = 'button'; b.className = 'cal__day'; b.textContent = d;
      var dUTC = Date.UTC(y, m, d), dow = new Date(dUTC).getUTCDay();
      var ok = dUTC >= todayUTC && dUTC <= maxUTC && WORK_DAYS.indexOf(dow) > -1 && daySlots(y, m, d).length > 0;
      b.disabled = !ok;
      if (dUTC === todayUTC) b.classList.add('is-today');
      if (state.date && state.date.y === y && state.date.m === m && state.date.d === d) b.classList.add('is-selected');
      b.setAttribute('aria-label', new Date(y, m, d).toDateString() + (ok ? '' : ' (unavailable)'));
      (function (dd) { b.addEventListener('click', function () { state.date = { y: y, m: m, d: dd }; state.slot = null; renderCal(); renderSlots(); }); })(d);
      days.appendChild(b);
    }
    var prev = $('[data-cal="-1"]', form), next = $('[data-cal="1"]', form);
    prev.disabled = y === today.y && m === today.m;
    next.disabled = Date.UTC(y, m + 1, 1) > maxUTC;
  }
  function renderSlots() {
    var list = $('.slots__list', form); list.innerHTML = '';
    if (!state.date) { list.innerHTML = '<p class="slots__empty">Select a date first.</p>'; return; }
    daySlots(state.date.y, state.date.m, state.date.d).forEach(function (dt) {
      var b = document.createElement('button');
      b.type = 'button'; b.className = 'slot';
      b.textContent = dt.toLocaleTimeString(undefined, { hour: 'numeric', minute: '2-digit' });
      if (state.slot && state.slot.getTime() === dt.getTime()) b.classList.add('is-selected');
      b.addEventListener('click', function () { state.slot = dt; renderSlots(); err(''); });
      list.appendChild(b);
    });
  }
  $$('.cal__nav', form).forEach(function (b) {
    b.addEventListener('click', function () {
      state.viewMonth = new Date(state.viewMonth.getFullYear(), state.viewMonth.getMonth() + (+b.dataset.cal), 1);
      renderCal();
    });
  });
  renderCal();

  function fmtLocal(dt) { return dt.toLocaleString(undefined, { weekday: 'long', day: 'numeric', month: 'long', hour: 'numeric', minute: '2-digit' }); }
  function fmtHome(dt) { return dt.toLocaleString('en-GB', { timeZone: HOME_TZ, weekday: 'short', day: 'numeric', month: 'short', hour: '2-digit', minute: '2-digit' }); }
  function summaryHTML() {
    return '<strong>' + esc(selectedService()) + '</strong><br>' + esc(fmtLocal(state.slot)) + ' · 30 min video call';
  }

  form.addEventListener('submit', function (e) {
    e.preventDefault();
    var f = form.elements;
    var bad = false;
    ['name', 'email', 'message'].forEach(function (n) {
      var el = f[n], v = el.value.trim();
      var invalid = !v || (n === 'email' && !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(v));
      el.closest('.field').classList.toggle('is-invalid', invalid);
      if (invalid) bad = true;
    });
    if (bad) return err('Please fill in the highlighted fields.');
    if (f._honey.value) return; // bot

    var payload = {
      _subject: 'New booking: ' + selectedService() + ' — ' + f.name.value.trim(),
      _template: 'table',
      _captcha: 'false',
      _replyto: f.email.value.trim(),
      Service: selectedService(),
      'Requested time (client)': fmtLocal(state.slot) + ' (' + userTZ + ')',
      'Requested time (Sri Lanka)': fmtHome(state.slot),
      Name: f.name.value.trim(),
      Email: f.email.value.trim(),
      Organisation: f.company.value.trim() || '—',
      Budget: f.budget.value || '—',
      Message: f.message.value.trim()
    };
    var btn = $('button[type="submit"]', form);
    btn.disabled = true; btn.querySelector('span').textContent = 'Sending…';

    fetch('https://formsubmit.co/ajax/' + BOOKING_EMAIL, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json', Accept: 'application/json' },
      body: JSON.stringify(payload)
    }).then(function (r) { return r.json(); })
      .then(function (res) {
        if (String(res.success) !== 'true') throw new Error(res.message || 'failed');
        done(false, payload);
      })
      .catch(function () { done(true, payload); })
      .finally(function () { btn.disabled = false; btn.querySelector('span').textContent = 'Confirm booking'; });
  });

  function done(viaMail, p) {
    $$('.bstep', form).forEach(function (s) { s.classList.remove('is-active'); });
    $('.booking__steps', form).style.display = 'none';
    var box = $('.bdone', form); box.hidden = false;
    var text = 'Thank you, ' + esc(p.Name.split(' ')[0]) + '! Your request for <strong>' + esc(fmtLocal(state.slot)) + '</strong> has been sent. I\'ll confirm by email within 24 hours.';
    if (viaMail) {
      var body = Object.keys(p).filter(function (k) { return k[0] !== '_'; }).map(function (k) { return k + ': ' + p[k]; }).join('\n');
      var href = 'mailto:' + BOOKING_EMAIL + '?subject=' + encodeURIComponent(p._subject) + '&body=' + encodeURIComponent(body);
      text = 'Almost there — please send the pre-filled email that just opened so I receive your request. <a class="link-underline" href="' + href + '">Open email again</a>';
      window.location.href = href;
    }
    $('.bdone__text', form).innerHTML = text;
  }

  $('#newBooking').addEventListener('click', function () {
    form.reset(); state.date = null; state.slot = null;
    $('.bdone', form).hidden = true; $('.booking__steps', form).style.display = '';
    renderCal(); renderSlots(); goStep(1);
  });
  $('#icsBtn').addEventListener('click', function () {
    if (!state.slot) return;
    var s = state.slot, e = new Date(s.getTime() + 30 * 60000);
    var z = function (d) { return d.toISOString().replace(/[-:]/g, '').replace(/\.\d{3}/, ''); };
    var ics = ['BEGIN:VCALENDAR', 'VERSION:2.0', 'PRODID:-//asmaashraf.com//Booking//EN', 'BEGIN:VEVENT',
      'UID:' + Date.now() + '@asmaashraf.com', 'DTSTAMP:' + z(new Date()), 'DTSTART:' + z(s), 'DTEND:' + z(e),
      'SUMMARY:Discovery call with Asma Ashraf', 'DESCRIPTION:' + selectedService() + ' — meeting link will be sent by email.',
      'END:VEVENT', 'END:VCALENDAR'].join('\r\n');
    var a = document.createElement('a');
    a.href = URL.createObjectURL(new Blob([ics], { type: 'text/calendar' }));
    a.download = 'call-with-asma-ashraf.ics'; a.click();
  });

  window.__preselect = preselectService;
  /* Arriving from another page with ?service=… picks that service */
  var want = new URLSearchParams(location.search).get('service');
  if (want) preselectService(want);
  })();

  /* =========================================================
     6. Motion (GSAP + Lenis)
     ========================================================= */
  var loader = $('.loader');

  if (!hasGSAP || reduceMotion) {
    document.documentElement.classList.add('no-motion');
    if (loader) loader.remove();
    $$('.count').forEach(function (c) { c.textContent = c.dataset.to; });
    $$('.fill-text').forEach(function (p) { p.style.opacity = 1; });
    if ($('.films__pin')) $('.films__pin').style.overflowX = 'auto';
    return;
  }

  gsap.registerPlugin(ScrollTrigger);

  /* Smooth scrolling */
  if (typeof window.Lenis !== 'undefined') {
    lenis = new Lenis({ duration: 1.15, smoothWheel: true });
    window.siteScroller = lenis;
    lenis.on('scroll', ScrollTrigger.update);
    gsap.ticker.add(function (t) { lenis.raf(t * 1000); });
    gsap.ticker.lagSmoothing(0);
    lenis.stop();
  }

  /* Split headings into words */
  $$('.split').forEach(function (h) {
    var walk = function (node, out) {
      node.childNodes.forEach(function (n) {
        if (n.nodeType === 3) {
          n.textContent.split(/(\s+)/).forEach(function (part) {
            if (!part) return;
            if (/^\s+$/.test(part)) out.appendChild(document.createTextNode(' '));
            else { var o = document.createElement('span'); o.className = 'wo'; o.style.cssText = 'display:inline-block;overflow:hidden;vertical-align:top;padding-bottom:.08em;margin-bottom:-.08em'; var i = document.createElement('span'); i.className = 'wi'; i.style.display = 'inline-block'; i.textContent = part; o.appendChild(i); out.appendChild(o); }
          });
        } else if (n.nodeType === 1) {
          var clone = n.cloneNode(false); walk(n, clone); out.appendChild(clone);
        }
      });
    };
    var frag = document.createElement('div'); walk(h, frag);
    h.innerHTML = ''; while (frag.firstChild) h.appendChild(frag.firstChild);
    gsap.set($$('.wi', h), { yPercent: 110 });
  });

  /* Fill-text words */
  $$('.fill-text').forEach(function (p) {
    p.innerHTML = p.textContent.trim().split(/\s+/).map(function (w) { return '<span class="w">' + w + '</span>'; }).join(' ');
  });

  /* Preloader */
  var num = $('.loader__num'), bar = $('.loader__bar span');
  if (!loader) {
    // Inner pages: no intro, just bring the page in
    requestAnimationFrame(function () { heroIntro(); if (lenis) lenis.start(); });
  } else {
  gsap.set('.loader__name span > *, .loader__name span', { yPercent: 0 });
  gsap.from('.loader__name span', { yPercent: 100, duration: 1, stagger: .1, ease: 'power4.out' });
  var prog = { v: 0 };
  var loaded = document.readyState === 'complete';
  window.addEventListener('load', function () { loaded = true; });
  var countTween = gsap.to(prog, {
    v: 100, duration: 1.8, ease: 'power2.inOut',
    onUpdate: function () { num.textContent = Math.round(prog.v); bar.style.width = prog.v + '%'; },
    onComplete: finishLoad
  });
  function finishLoad() {
    var go = function () {
      var tl = gsap.timeline();
      tl.to('.loader__inner, .loader__bar', { opacity: 0, y: 20, duration: .45, ease: 'power2.in' });
      if ($('.door')) {
        // Cinema doors swing open onto the film
        tl.to('.door__handle', { scaleY: .8, duration: .22, ease: 'power2.out' })
          .to('.door--l', { rotateY: -110, duration: 1.5, ease: 'expo.inOut' }, '+=.05')
          .to('.door--r', { rotateY: 110, duration: 1.5, ease: 'expo.inOut' }, '<')
          .to('.door', { opacity: 0, duration: .5, ease: 'power1.in' }, '<.9')
          .set(loader, { pointerEvents: 'none' }, '<')
          .add(heroIntro, '<-.6');
      } else {
        tl.to(loader, { clipPath: 'inset(0 0 100% 0)', duration: 1, ease: 'expo.inOut' }, '-=.2')
          .add(heroIntro, '-=.55');
      }
      tl
        .add(function () { loader.remove(); if (lenis) lenis.start(); ScrollTrigger.refresh(); });
    };
    if (loaded) return go();
    var fired = false;
    var once = function () { if (!fired) { fired = true; go(); } };
    window.addEventListener('load', once, { once: true });
    setTimeout(once, 1200); // never keep visitors waiting
  }
  }

  /* ---- Hero: the film plays inside the name, then we zoom through it ---- */
  var cleanHero = !!$('.hc');
  function heroIntro() {
    var tl = gsap.timeline({ defaults: { ease: 'expo.out' } });
    if (!$('.hero')) {
      tl.from('.page-head > *', { y: 40, opacity: 0, duration: 1.1, stagger: .08 });
      return;
    }
    if (cleanHero) {
      tl.to('.hero__title .line__in', { yPercent: 0, duration: 1.3, stagger: .1 })
        .from('.hero__eyebrow, .hero__lead, .hero__ctas > *', { y: 30, opacity: 0, duration: 1, stagger: .07 }, '-=1')
        .from('.hc__blob', { scale: 0, duration: 1.4, ease: 'elastic.out(1,.7)' }, '-=1.3')
        .from('.hc__screen', { y: 80, rotate: 8, scale: .85, opacity: 0, duration: 1.4 }, '-=1.3')
        .from('.hc__float', { scale: 0, rotate: -30, duration: 1.1, stagger: .12, ease: 'back.out(1.7)' }, '-=1')
        .from('.hc__sticker', { scale: 0, rotate: -180, duration: 1.2 }, '-=.9')
        .from('.nav > *', { y: -30, opacity: 0, duration: 1, stagger: .06 }, '-=1.2');
      return;
    }
    tl.from('.hero__mask-line', { yPercent: 60, opacity: 0, duration: 1.6, stagger: .12 })
      .from('.viewfinder .vf', { scale: 1.6, opacity: 0, duration: 1.2, stagger: .05 }, '-=1.2')
      .from('.viewfinder span', { opacity: 0, duration: .8, stagger: .08 }, '-=.9')
      .from('.nav > *', { y: -30, opacity: 0, duration: 1, stagger: .06 }, '-=1');
  }

  gsap.set('.hero__title .line__in', { yPercent: 115 });
  if (!$('.hero')) { /* inner page */ } else if (cleanHero) {
    /* Scroll: the showreel screen grows until it fills the page */
    var coverScale = function () {
      var r = $('.hc__screen').getBoundingClientRect();
      return Math.max(window.innerWidth / r.width, window.innerHeight / r.height) * 1.04;
    };
    var coverX = function () { var r = $('.hc__screen').getBoundingClientRect(); return window.innerWidth / 2 - (r.left + r.width / 2); };
    var coverY = function () { var r = $('.hc__screen').getBoundingClientRect(); return window.innerHeight / 2 - (r.top + r.height / 2); };
    gsap.timeline({
      scrollTrigger: { trigger: '.hero', start: 'top top', end: '+=110%', pin: true, scrub: 1, anticipatePin: 1, invalidateOnRefresh: true }
    })
      .to('.hc__text', { x: -80, opacity: 0, duration: .5, ease: 'power2.in' }, 0)
      .to('.hc__float--a', { x: -260, y: -200, rotate: -40, opacity: 0, duration: .6 }, 0)
      .to('.hc__float--b', { x: 260, y: 220, rotate: 40, opacity: 0, duration: .6 }, 0)
      .to('.hc__sticker, .hc__hint, .hc__blob', { scale: 0, opacity: 0, duration: .4 }, 0)
      .to('.hc__screen', { x: coverX, y: coverY, scale: coverScale, rotate: 0, borderRadius: 0, duration: 1, ease: 'power2.inOut' }, 0)
      .to({}, { duration: .3 });
  } else {
  var heroTL = gsap.timeline({
    scrollTrigger: { trigger: '.hero', start: 'top top', end: '+=130%', pin: true, scrub: 1, anticipatePin: 1 }
  });
  heroTL
    .to('.hero__mask', { scale: 9, ease: 'power2.in', duration: 1 }, 0)
    .to('.hero__mask', { opacity: 0, ease: 'power1.in', duration: .45 }, .55)
    .to('.viewfinder', { opacity: 0, scale: 1.08, duration: .4 }, 0)
    .to('.hero__shade', { opacity: 1, duration: .5 }, .6)
    .set('.hero__content', { opacity: 1 }, .7)
    .to('.hero__title .line__in', { yPercent: 0, stagger: .06, duration: .4, ease: 'power3.out' }, .72)
    .from('.hero__eyebrow, .hero__lead, .hero__ctas > *', { y: 30, opacity: 0, stagger: .04, duration: .35 }, .8)
    .to({}, { duration: .35 }); // hold the final frame a moment
  }

  /* Pause the hero film when it's off screen (saves battery) */
  var heroVid = $('.hero__video');
  if (heroVid) ScrollTrigger.create({ trigger: '.hero', start: 'top bottom', end: 'bottom top',
    onToggle: function (s) { if (s.isActive) { var p = heroVid.play(); if (p && p.catch) p.catch(function () {}); } else heroVid.pause(); } });

  /* ---- Film HUD: timecode + scene names ---- */
  var hud = $('.hud'), tcEl = $('.hud__tc'), sceneNum = $('.hud__num'), sceneName = $('.hud__name');
  if (hud) {
  var FPS = 24, TOTAL_SEC = 180;
  var pad = function (n) { return String(n).padStart(2, '0'); };
  ScrollTrigger.create({
    start: 0, end: 'max',
    onUpdate: function (self) {
      var frames = Math.floor(self.progress * TOTAL_SEC * FPS);
      var sec = Math.floor(frames / FPS);
      tcEl.textContent = '00:' + pad(Math.floor(sec / 60)) + ':' + pad(sec % 60) + ':' + pad(frames % FPS);
      hud.classList.toggle('is-on', self.scroll() > window.innerHeight * 1.2);
    }
  });
  $$('[data-scene]').forEach(function (sec, i) {
    ScrollTrigger.create({ trigger: sec, start: 'top 55%', refreshPriority: -20,
      // pinned sections: the scene lasts until the pin is released
      end: function () { var p = ScrollTrigger.getAll().filter(function (t) { return t.pin === sec; })[0]; return p ? p.end + window.innerHeight * .45 : 'bottom 55%'; },
      onToggle: function (s) { if (s.isActive) { sceneNum.textContent = 'SC ' + pad(i + 1); sceneName.textContent = sec.dataset.scene; } } });
  });
  }

  /* ---- Interlude: artwork trail follows the cursor / finger ---- */
  (function () {
    var zone = $('.interlude'), layer = $('.interlude__trail');
    if (!zone) return;
    var pool = DATA.work.filter(function (w) { return w.img; }).map(function (w) { return 'assets/img/' + w.img + '.webp'; });
    var idx = 0, last = null, live = 0, z = 1;
    // warm the first few images so the trail feels instant
    pool.slice(0, 8).forEach(function (src) { var i = new Image(); i.src = src; });
    function spawn(x, y) {
      if (live > 14) return;
      var r = zone.getBoundingClientRect();
      var fig = document.createElement('div');
      fig.className = 'trail-img';
      fig.innerHTML = '<img src="' + pool[idx++ % pool.length] + '" alt="" />';
      fig.style.zIndex = z++;
      layer.appendChild(fig); live++;
      var w = fig.offsetWidth || 180, h = w * 1.25;
      gsap.set(fig, { x: x - r.left - w / 2, y: y - r.top - h / 2, rotate: gsap.utils.random(-14, 14), scale: .4, opacity: 0 });
      gsap.timeline({ onComplete: function () { fig.remove(); live--; } })
        .to(fig, { scale: 1, opacity: 1, duration: .45, ease: 'back.out(1.7)' })
        .to(fig, { y: '+=' + gsap.utils.random(60, 140), scale: .7, opacity: 0, rotate: '+=' + gsap.utils.random(-10, 10), duration: .9, ease: 'power2.in' }, '+=.35');
    }
    zone.addEventListener('pointermove', function (e) {
      if (!last) { last = { x: e.clientX, y: e.clientY }; return; }
      var dx = e.clientX - last.x, dy = e.clientY - last.y;
      if (dx * dx + dy * dy > 95 * 95) { spawn(e.clientX, e.clientY); last = { x: e.clientX, y: e.clientY }; }
    });
    zone.addEventListener('pointerleave', function () { last = null; });
    // gentle auto-play so the section is alive even before anyone moves
    var auto = null, t = 0;
    ScrollTrigger.create({ trigger: zone, start: 'top 70%', end: 'bottom 30%',
      onToggle: function (s) {
        clearInterval(auto);
        if (s.isActive) auto = setInterval(function () {
          if (last) return; // the visitor is driving
          var r = zone.getBoundingClientRect(); t += .55;
          spawn(r.left + r.width / 2 + Math.cos(t) * r.width * .33, r.top + r.height / 2 + Math.sin(t * 1.3) * r.height * .3);
        }, 420);
      } });
    gsap.from('.interlude__title span', { yPercent: 100, opacity: 0, stagger: .12, duration: 1.2, ease: 'expo.out', scrollTrigger: { trigger: zone, start: 'top 70%' } });
  })();

  /* ---- End credits roll ---- */
  var roll = $('.credits__roll');
  if (roll) {
    gsap.to(roll, {
      y: function () { return -(roll.offsetHeight - window.innerHeight * .9); }, ease: 'none',
      scrollTrigger: { trigger: '.credits', start: 'top top', end: function () { return '+=' + roll.offsetHeight * .8; }, pin: true, scrub: true, invalidateOnRefresh: true, refreshPriority: -10 }
    });
  }

  /* Split heading reveals */
  $$('.split').forEach(function (h) {
    gsap.to($$('.wi', h), { yPercent: 0, duration: 1.2, stagger: .05, ease: 'expo.out', scrollTrigger: { trigger: h, start: 'top 88%' } });
  });

  /* Generic reveals */
  ScrollTrigger.batch('.reveal', {
    start: 'top 90%',
    onEnter: function (els) { gsap.to(els, { opacity: 1, y: 0, duration: 1.1, stagger: .08, ease: 'expo.out', overwrite: true }); }
  });

  /* Clip reveals with inner zoom */
  $$('.clip-reveal').forEach(function (el) {
    var img = $('img', el);
    var tl = gsap.timeline({ scrollTrigger: { trigger: el, start: 'top 85%' } });
    tl.to(el, { clipPath: 'inset(0% 0 0 0)', duration: 1.4, ease: 'expo.inOut' });
    if (img) tl.from(img, { scale: 1.35, duration: 1.8, ease: 'expo.out' }, 0);
    if (img) gsap.fromTo(img, { yPercent: -6 }, { yPercent: 6, ease: 'none', scrollTrigger: { trigger: el, start: 'top bottom', end: 'bottom top', scrub: true } });
  });

  /* Counters */
  $$('.count').forEach(function (c) {
    var o = { v: 0 }, to = +c.dataset.to;
    ScrollTrigger.create({ trigger: c, start: 'top 90%', once: true, onEnter: function () {
      gsap.to(o, { v: to, duration: 2, ease: 'power3.out', onUpdate: function () { c.textContent = Math.round(o.v); } });
    } });
  });

  /* About text fill on scroll */
  $$('.fill-text').forEach(function (p) {
    gsap.to($$('.w', p), { opacity: 1, stagger: .1, ease: 'none', scrollTrigger: { trigger: p, start: 'top 80%', end: 'bottom 45%', scrub: true } });
  });

  /* About badge rotate on scroll */
  if ($('.about__badge')) gsap.to('.about__badge', { rotate: 180, ease: 'none', scrollTrigger: { trigger: '.about', start: 'top bottom', end: 'bottom top', scrub: true } });

  /* Services: rounded panel scales in */
  if ($('.services')) gsap.from('.services', { borderRadius: '120px 120px 0 0', scale: .96, ease: 'none', scrollTrigger: { trigger: '.services', start: 'top bottom', end: 'top 30%', scrub: true } });

  /* Marquee speeds up with scroll velocity */
  var mq = $('.marquee__track');
  if (lenis && mq) lenis.on('scroll', function (e) {
    var v = Math.min(Math.abs(e.velocity) / 20, 3);
    mq.style.animationDuration = (32 / (1 + v)) + 's';
  });

  /* Films horizontal scroll */
  var mm = gsap.matchMedia();
  if (track) mm.add('(min-width: 901px)', function () {
    var pin = $('.films__pin');
    var dist = function () { return track.scrollWidth - window.innerWidth; };
    var tween = gsap.to(track, {
      x: function () { return -dist(); }, ease: 'none',
      scrollTrigger: { trigger: pin, start: 'center center', end: function () { return '+=' + dist(); }, pin: true, scrub: 1, invalidateOnRefresh: true, anticipatePin: 1 }
    });
    $$('.film', track).forEach(function (card) {
      gsap.from(card, { rotateY: -12, scale: .9, opacity: .4, ease: 'none',
        scrollTrigger: { trigger: card, containerAnimation: tween, start: 'left right', end: 'left 55%', scrub: true } });
    });
    return function () { gsap.set(track, { x: 0 }); };
  });
  if (track) mm.add('(max-width: 900px)', function () {
    var pin = $('.films__pin');
    pin.style.overflowX = 'auto';
    pin.style.scrollSnapType = 'x mandatory';
    $$('.film', track).forEach(function (c) { c.style.scrollSnapAlign = 'center'; });
    return function () { pin.style.overflowX = ''; };
  });

  /* Progress bar + nav behaviour */
  gsap.to('.progress', { scaleX: 1, ease: 'none', scrollTrigger: { start: 0, end: 'max', scrub: true } });
  var nav = $('.nav'), lastY = 0;
  ScrollTrigger.create({
    start: 0, end: 'max',
    onUpdate: function (self) {
      var y = self.scroll();
      nav.classList.toggle('is-scrolled', y > 40);
      nav.classList.toggle('is-hidden', y > 400 && y > lastY && !document.body.classList.contains('menu-open'));
      lastY = y;
    }
  });
  /* Highlight the menu link for the current page */
  var here = location.pathname.split('/').pop().replace(/\.html$/, '');
  $$('.nav__links a, .menu nav a').forEach(function (a) { if (here && a.getAttribute('href') === '/' + here) a.classList.add('is-active'); });

  /* Footer big text */
  if ($('.footer__big')) gsap.from('.footer__big span', { yPercent: 60, opacity: 0, stagger: .1, duration: 1.2, ease: 'expo.out', scrollTrigger: { trigger: '.footer__big', start: 'top 90%' } });

  /* ---------- Pointer-only effects ---------- */
  if (finePointer) {
    /* Custom cursor */
    var cursor = $('.cursor'), label = $('.cursor__label');
    var cx = gsap.quickTo(cursor, 'x', { duration: .35, ease: 'power3' });
    var cy = gsap.quickTo(cursor, 'y', { duration: .35, ease: 'power3' });
    window.addEventListener('mousemove', function (e) { cx(e.clientX); cy(e.clientY); });
    document.addEventListener('mouseover', function (e) {
      var l = e.target.closest('[data-cursor]');
      var h = e.target.closest('a, button, label, input, select, textarea');
      cursor.classList.toggle('is-label', !!l);
      label.textContent = l ? l.dataset.cursor : '';
      cursor.classList.toggle('is-hover', !l && !!h);
    });

    /* Magnetic buttons */
    $$('.magnetic').forEach(function (m) {
      var mx = gsap.quickTo(m, 'x', { duration: .6, ease: 'elastic.out(1, .4)' });
      var my = gsap.quickTo(m, 'y', { duration: .6, ease: 'elastic.out(1, .4)' });
      m.addEventListener('mousemove', function (e) {
        var r = m.getBoundingClientRect();
        mx((e.clientX - r.left - r.width / 2) * .35); my((e.clientY - r.top - r.height / 2) * .35);
      });
      m.addEventListener('mouseleave', function () { mx(0); my(0); });
    });

    /* Service image preview follows cursor */
    var pv = $('.svc-preview'), pvImg = pv && $('img', pv);
    if (pv) {
    var px = gsap.quickTo(pv, 'x', { duration: .6, ease: 'power3' });
    var py = gsap.quickTo(pv, 'y', { duration: .6, ease: 'power3' });
    $$('.svc').forEach(function (s) {
      s.addEventListener('mouseenter', function () { pvImg.src = s.dataset.img; gsap.to(pv, { opacity: 1, scale: 1, rotate: -4, duration: .5, ease: 'power3.out' }); });
      s.addEventListener('mouseleave', function () { gsap.to(pv, { opacity: 0, scale: .6, rotate: 0, duration: .4 }); });
      s.addEventListener('mousemove', function (e) { px(e.clientX + 30); py(e.clientY - 180); });
    });
    }

    /* Tile tilt */
    $$('.tile, .award').forEach(function (t) {
      t.addEventListener('mousemove', function (e) {
        var r = t.getBoundingClientRect();
        gsap.to(t, { rotateX: -((e.clientY - r.top) / r.height - .5) * 6, rotateY: ((e.clientX - r.left) / r.width - .5) * 6, transformPerspective: 900, duration: .5 });
      });
      t.addEventListener('mouseleave', function () { gsap.to(t, { rotateX: 0, rotateY: 0, duration: .7, ease: 'power3.out' }); });
    });
  }

  /* Drag to scroll on mobile film strip shouldn't trigger click */
  var startX = 0;
  if (track) track.addEventListener('pointerdown', function (e) { startX = e.clientX; dragMoved = false; });
  if (track) track.addEventListener('pointermove', function (e) { if (Math.abs(e.clientX - startX) > 8) dragMoved = true; });

  /* Keep scroll positions accurate as late images / fonts change layout */
  var refreshT;
  // Triggers were created out of page order (hero, credits, then films);
  // sort them top-to-bottom so each pin's spacing is counted for the ones below it.
  var sortAndRefresh = function () { ScrollTrigger.sort(); ScrollTrigger.refresh(); };
  sortAndRefresh();
  var softRefresh = function () { clearTimeout(refreshT); refreshT = setTimeout(sortAndRefresh, 250); };
  window.addEventListener('load', softRefresh);
  if (document.fonts && document.fonts.ready) document.fonts.ready.then(softRefresh);
  $$('main img').forEach(function (img) { if (!img.complete) img.addEventListener('load', softRefresh, { once: true }); });
  if ('ResizeObserver' in window) new ResizeObserver(softRefresh).observe($('main'));
})();
