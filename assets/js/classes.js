/* Class fees by country. Change the prices here; the page updates by itself.
   course = small-group course, per person · team = team workshop, per team */
(function () {
  'use strict';
  var FEES = {
    lk:    { course: 'Rs 7,500 – 15,000 per person', team: 'Rs 35,000 – 75,000 per team' },
    south: { course: '$25 – 50 per person',          team: '$120 – 250 per team' },
    world: { course: '$150 – 400 per person',        team: '$750 – 2,500 per team' }
  };
  /* First guess from the visitor's time zone. They can change it with the buttons. */
  var ZONES = { 'Asia/Colombo': 'lk', 'Asia/Kolkata': 'south', 'Asia/Calcutta': 'south', 'Indian/Maldives': 'south' };

  var buttons = [].slice.call(document.querySelectorAll('[data-region]'));
  var fees = [].slice.call(document.querySelectorAll('[data-fee]'));
  if (!buttons.length) return;

  function show(region) {
    buttons.forEach(function (b) { b.setAttribute('aria-pressed', String(b.dataset.region === region)); });
    fees.forEach(function (f) { f.textContent = FEES[region][f.dataset.fee]; });
  }
  buttons.forEach(function (b) { b.addEventListener('click', function () { show(b.dataset.region); }); });
  show(ZONES[Intl.DateTimeFormat().resolvedOptions().timeZone] || 'world');
})();
