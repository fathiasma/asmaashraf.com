/* Holiday wishes. Each one shows for a single day, every year, on the visitor's own calendar.
   To add another, copy a line: month-day (no leading zeros), icon, bold text, small text. */
(function () {
  'use strict';
  var WISHES = {
    '12-25': ['🎄', 'Merry Christmas!', 'Wishing you a day full of joy.'],
    '1-1': ['🎉', 'Happy New Year!', 'Here’s to new stories together.']
  };
  var now = new Date();
  var w = WISHES[(now.getMonth() + 1) + '-' + now.getDate()];
  if (!w) return;

  var p = document.createElement('p');
  p.className = 'wish';
  p.innerHTML = '<span aria-hidden="true">' + w[0] + '</span><b>' + w[1] + '</b><span>' + w[2] + '</span>';

  var homeLine = document.querySelector('.hero__eyebrow');      // home: takes the place of the small top line
  var pageHead = document.querySelector('.page-head');          // other pages: sits above the page title
  if (homeLine) homeLine.replaceWith(p);
  else if (pageHead) pageHead.insertBefore(p, pageHead.firstChild);
})();
