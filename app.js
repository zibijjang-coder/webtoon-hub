(function () {
  'use strict';

  var tabs = Array.prototype.slice.call(document.querySelectorAll('.tab[data-filter]'));
  var cards = Array.prototype.slice.call(document.querySelectorAll('#works .card[data-status]'));
  var empty = document.getElementById('empty');
  var grid = document.getElementById('works');

  if (!tabs.length || !cards.length) return;

  function applyFilter(filter) {
    var shown = 0;
    cards.forEach(function (card) {
      var match = filter === 'all' || card.getAttribute('data-status') === filter;
      if (match) {
        card.removeAttribute('hidden');
        shown += 1;
      } else {
        card.setAttribute('hidden', '');
      }
    });

    tabs.forEach(function (tab) {
      var active = tab.getAttribute('data-filter') === filter;
      tab.classList.toggle('is-active', active);
      tab.setAttribute('aria-pressed', active ? 'true' : 'false');
    });

    if (empty) empty.hidden = shown > 0;
    if (grid) grid.setAttribute('data-filter', filter);
  }

  tabs.forEach(function (tab) {
    tab.addEventListener('click', function () {
      applyFilter(tab.getAttribute('data-filter'));
    });
  });

  // Deep link: #filter=completed 등으로 바로 열기
  var hash = (window.location.hash || '').replace('#', '');
  if (hash.indexOf('filter=') === 0) {
    var wanted = hash.slice('filter='.length);
    if (tabs.some(function (t) { return t.getAttribute('data-filter') === wanted; })) {
      applyFilter(wanted);
    }
  }
})();
