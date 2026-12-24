/* Class fees by country. Change the prices here; the page updates by itself.
   single = 2-hour class · team = 3-hour team class · basic / advanced / business = one-to-one, per month
   weekly = workshops (coming soon) */
(function () {
  'use strict';
  var ASK = 'Shared when you ask', LATER = 'Fee announced when it opens';
  var FEES = {
    lk: {
      single: 'Rs 2,500 per person', team: 'Rs 7,500 per class',
      basic: 'Rs 7,500 / month', advanced: 'Rs 15,000 / month', business: 'Rs 16,999 / month',
      weekly: 'Rs 2,500 per class'
    },
    south: { single: ASK, team: '$120 – 250 per team', basic: ASK, advanced: ASK, business: ASK, weekly: LATER },
    world: { single: ASK, team: '$750 – 2,500 per team', basic: ASK, advanced: ASK, business: ASK, weekly: LATER }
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
