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
  [].forEach.call(document.querySelectorAll('[data-lesson]'), function (b) {
    b.addEventListener('click', function () { show(b.dataset.lesson); });
  });
  closeBtn.addEventListener('click', hide);
  box.addEventListener('click', function (e) { if (e.target === box) hide(); });
  document.addEventListener('keydown', function (e) { if (e.key === 'Escape' && box.classList.contains('is-open')) hide(); });
})();
