
(function () {
  var cardsEl = document.getElementById('cards');
  if (!cardsEl) return;
  var cards = Array.prototype.slice.call(cardsEl.querySelectorAll('.card'));
  var rows = Array.prototype.slice.call(document.querySelectorAll('#dataTable tbody tr'));
  var tbody = document.querySelector('#dataTable tbody');
  var q = document.getElementById('q');
  var chips = Array.prototype.slice.call(document.querySelectorAll('.chip'));
  var profitOnly = document.getElementById('profitOnly');
  var sortSel = document.getElementById('sort');
  var count = document.getElementById('count');
  var empty = document.getElementById('empty');
  var state = { cat: 'all', query: '', profitOnly: false, sort: 'spread' };

  function num(el, attr) {
    var v = el.getAttribute(attr);
    if (v === null || v === '') return -Infinity;
    var n = parseFloat(v);
    return isNaN(n) ? -Infinity : n;
  }
  function str(el, attr) { return el.getAttribute(attr) || ''; }
  function cmp(a, b) {
    if (state.sort === 'pct') {
      var d2 = num(b, 'data-pct') - num(a, 'data-pct');
      if (d2 !== 0 && !isNaN(d2)) return d2;
      return num(b, 'data-spread') - num(a, 'data-spread');
    }
    if (state.sort === 'msrp') {
      return num(b, 'data-msrp') - num(a, 'data-msrp');
    }
    if (state.sort === 'updated') {
      var ua = str(a, 'data-updated'), ub = str(b, 'data-updated');
      if (ua === ub) return num(b, 'data-spread') - num(a, 'data-spread');
      return ua < ub ? 1 : -1;
    }
    // spread (default)
    var d = num(b, 'data-spread') - num(a, 'data-spread');
    if (d !== 0 && !isNaN(d)) return d;
    return str(a, 'data-name').localeCompare(str(b, 'data-name'));
  }
  function matches(el) {
    if (state.cat !== 'all' && el.getAttribute('data-cat') !== state.cat) return false;
    if (state.profitOnly && el.getAttribute('data-profit') !== '1') return false;
    if (state.query) {
      var toks = state.query.split(/\s+/).filter(Boolean);
      var name = str(el, 'data-name').toLowerCase();
      for (var i = 0; i < toks.length; i++) {
        if (name.indexOf(toks[i].toLowerCase()) === -1) return false;
      }
    }
    return true;
  }
  function apply() {
    cards.sort(cmp);
    var visible = 0;
    cards.forEach(function (c) {
      var ok = matches(c);
      c.style.display = ok ? '' : 'none';
      cardsEl.appendChild(c);
      if (ok) visible++;
    });
    rows.sort(cmp);
    rows.forEach(function (r) {
      r.style.display = matches(r) ? '' : 'none';
      if (tbody) tbody.appendChild(r);
    });
    if (count) count.textContent = cards.length + '件中 ' + visible + '件を表示';
    if (empty) empty.hidden = visible !== 0;
  }
  chips.forEach(function (c) {
    c.addEventListener('click', function () {
      chips.forEach(function (x) { x.classList.remove('active'); x.setAttribute('aria-pressed', 'false'); });
      c.classList.add('active');
      c.setAttribute('aria-pressed', 'true');
      state.cat = c.getAttribute('data-cat') || 'all';
      apply();
    });
  });
  if (q) q.addEventListener('input', function () { state.query = q.value.trim(); apply(); });
  if (profitOnly) profitOnly.addEventListener('change', function () { state.profitOnly = profitOnly.checked; apply(); });
  if (sortSel) sortSel.addEventListener('change', function () { state.sort = sortSel.value; apply(); });
  apply();
})();
