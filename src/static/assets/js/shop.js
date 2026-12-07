/* Kataloq süzgəci, məhsul səhifəsi, səbət, biznes forması. */
(function () {
  var FC = window.FC, $ = FC.$, $$ = FC.$$, d = document;
  /* kataloq */
  var tabs = $('#tabs');
  if (tabs) {
    var q = $('#q'), cats = $$('.cat'), none = $('#none'), ps = new URLSearchParams(location.search), c = ps.get('c') || '', s = ps.get('s') || '';
    var apply = function () {
      var term = q.value.trim().toLowerCase(), any = false;
      $$('a', tabs).forEach(function (a) { a.classList.toggle('on', a.dataset.c === c) });
      cats.forEach(function (sec) {
        var vis = 0;
        $$('.sub', sec).forEach(function (sb) { var n = 0; $$('.pc', sb).forEach(function (p) { var ok = (!c || p.dataset.cat === c) && (!s || p.dataset.sub === s) && (!term || p.dataset.n.indexOf(term) > -1); p.hidden = !ok; if (ok) n++ }); sb.hidden = !n; vis += n });
        sec.hidden = !vis; if (vis) any = true;
      });
      none.hidden = any;
    };
    tabs.addEventListener('click', function (e) { var a = e.target.closest('a'); if (!a) return; e.preventDefault(); c = a.dataset.c; s = ''; history.replaceState(null, '', c ? '?c=' + c : location.pathname); apply(); scrollTo({ top: 0 }) });
    q.addEventListener('input', apply); apply();
  }
  /* məhsul */
  var psz = $('#psz');
  if (psz) psz.addEventListener('click', function (e) {
    var b = e.target.closest('.sz'); if (!b) return; $$('.sz', psz).forEach(function (x) { x.classList.toggle('on', x === b) });
    var add = $('#padd'), ask = $('#pask'), st = $('#pst'), ok = b.dataset.stock === '1';
    $('#ppr').textContent = b.dataset.pr; ['k', 'n', 'l', 'p', 'i', 'id'].forEach(function (k) { add.dataset[k] = b.dataset[k] });
    var pi = $('#pimg'); pi.src = pi.src.replace(/[^/]+\.webp/, b.dataset.i + '.webp'); pi.alt = b.dataset.n + (b.dataset.l ? ' · ' + b.dataset.l : ''); add.hidden = !ok; ask.hidden = ok; st.textContent = ok ? '' : st.dataset.out; st.classList.toggle('off', !ok);
  });
  /* səbət */
  var cl = $('#cl');
  if (cl) {
    var cf = $('#cf'), ct = $('#ct');
    var draw = function () {
      var a = FC.cart.get(); cl.innerHTML = ''; cf.hidden = !a.length;
      if (!a.length) { var e = d.createElement('div'); e.className = 'cart-empty'; e.innerHTML = '<p></p><a class="btn btn-red"></a>'; e.firstChild.textContent = FC.t.empty; e.lastChild.textContent = FC.t.go; e.lastChild.href = FC.base + '/kataloq/'; cl.appendChild(e); return }
      a.forEach(function (y) {
        var r = d.createElement('div'); r.className = 'ci';
        r.innerHTML = '<img alt="" width="84" height="84"><div class="ci-n"><b></b><span></span><div class="ci-q"><button type="button" data-d="-1">−</button><output aria-live="polite"></output><button type="button" data-d="1">+</button><button type="button" class="rm" data-d="0"></button></div></div><div class="ci-p"></div>';
        $('img', r).src = '/media/p/' + y.i + '.webp'; $('[data-d="-1"]', r).setAttribute('aria-label', FC.t.less + ' · ' + y.n); $('[data-d="1"]', r).setAttribute('aria-label', FC.t.more + ' · ' + y.n); $('b', r).textContent = y.n; $('span', r).textContent = (y.l ? y.l + ' · ' : '') + FC.money(y.p); $('output', r).textContent = y.q; $('.rm', r).textContent = FC.t.remove; $('.ci-p', r).textContent = FC.money(y.q * y.p);
        r.addEventListener('click', function (e) { var b = e.target.closest('button'); if (!b) return; var dl = +b.dataset.d; FC.cart.qty(y.k, dl ? y.q + dl : 0) });
        cl.appendChild(r);
      });
      ct.textContent = FC.money(FC.cart.total());
    };
    d.addEventListener('fc-cart', draw); draw();
    cf.addEventListener('submit', function (e) {
      e.preventDefault(); var f = new FormData(cf), a = FC.cart.get(), L = [FC.t.hello, ''];
      a.forEach(function (y, i) { L.push((i + 1) + '. ' + y.n + (y.l ? ' ' + y.l : '') + ' × ' + y.q + ' = ' + FC.money(y.q * y.p)) });
      L.push('', FC.t.total + ': ' + FC.money(FC.cart.total()), '', FC.t.name + ': ' + f.get('n'), FC.t.phone + ': ' + f.get('p'));
      if (f.get('a')) L.push(FC.t.addr + ': ' + f.get('a')); if (f.get('m')) L.push(FC.t.note + ': ' + f.get('m'));
      if (FC.clubLine && FC.clubLine()) L.push('', FC.clubLine());
      window.open('https://wa.me/' + FC.wa + '?text=' + encodeURIComponent(L.join('\n')), '_blank', 'noopener');
    });
  }
  /* biznes forması */
  var bf = $('#bf');
  if (bf) bf.addEventListener('submit', function (e) {
    e.preventDefault(); var f = new FormData(bf), L = [bf.dataset.hello, '']; $$('label', bf).forEach(function (l) { var i = $('input,textarea', l), v = i.value.trim(); if (v) L.push(l.firstChild.textContent.trim() + ': ' + v) });
    window.open('https://wa.me/' + FC.wa + '?text=' + encodeURIComponent(L.join('\n')), '_blank', 'noopener');
  });
})();
