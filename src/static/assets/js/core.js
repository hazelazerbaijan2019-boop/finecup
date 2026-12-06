/* Ümumi: səbət (localStorage), üst zolaq, menyu, görünəndə açılma, Lenis. */
(function () {
  var FC = window.FC || (window.FC = {}), d = document, $ = function (s, r) { return (r || d).querySelector(s) }, $$ = function (s, r) { return [].slice.call((r || d).querySelectorAll(s)) };
  FC.$ = $; FC.$$ = $$;
  FC.money = function (n) { return (n % 1 ? n.toFixed(2).replace('.', ',') : String(n)) + ' ' + FC.cur };

  /* səbət */
  var KEY = 'fc-cart';
  var cart = FC.cart = {
    get: function () { try { return JSON.parse(localStorage.getItem(KEY)) || [] } catch (e) { return [] } },
    set: function (a) { try { localStorage.setItem(KEY, JSON.stringify(a)) } catch (e) { } badge(); d.dispatchEvent(new Event('fc-cart')) },
    add: function (it) { var a = cart.get(), x = a.filter(function (y) { return y.k === it.k })[0]; if (x) x.q++; else { it.q = 1; a.push(it) } cart.set(a) },
    qty: function (k, q) { var a = cart.get().map(function (y) { if (y.k === k) y.q = q; return y }).filter(function (y) { return y.q > 0 }); cart.set(a) },
    count: function () { return cart.get().reduce(function (s, y) { return s + y.q }, 0) },
    total: function () { return cart.get().reduce(function (s, y) { return s + y.q * y.p }, 0) }
  };
  var cc = $('#cc');
  function badge(pop) { if (!cc) return; var n = cart.count(); cc.hidden = !n; cc.textContent = n; if (pop) { cc.classList.remove('pop'); void cc.offsetWidth; cc.classList.add('pop') } }
  badge();
  var toast = $('#toast'), tt;
  FC.toast = function (msg) { if (!toast) return; toast.innerHTML = ''; var s = d.createElement('span'); s.textContent = msg; var a = d.createElement('a'); a.href = FC.base + '/sebet/'; a.textContent = FC.t.view; toast.appendChild(s); toast.appendChild(a); toast.hidden = false; toast.style.animation = 'none'; void toast.offsetWidth; toast.style.animation = ''; clearTimeout(tt); tt = setTimeout(function () { toast.hidden = true }, 3800) };
  d.addEventListener('click', function (e) {
    var b = e.target.closest('[data-add]'); if (!b || b.disabled) return;
    var s = b.dataset; cart.add({ k: +s.k, id: s.id, n: s.n, l: s.l, p: +s.p, i: s.i }); badge(true); FC.toast(s.n + (s.l ? ' · ' + s.l : '') + ' — ' + FC.t.added);
  });

  /* üst zolaq: aşağı sürüşəndə gizlən, yuxarıda görün; fon altındakı bölməyə görə */
  var hd = $('#hd'), last = 0, zones = [];
  function measure() { zones = $$('[data-hd]').map(function (el) { var r = el.getBoundingClientRect(); return { top: r.top + scrollY, bot: r.bottom + scrollY, v: el.dataset.hd.split(',') } }) }
  FC.hdTone = function (tone, bg) { if (hd.dataset.tone !== tone) hd.dataset.tone = tone; if ((hd.dataset.bg || '') !== (bg || '')) hd.dataset.bg = bg || '' };
  function onScroll() {
    var y = scrollY;
    if (!FC.menuOpen) hd.classList.toggle('hide', y > last && y > 400); last = y;
    if (zones.length) { var z = null; for (var i = 0; i < zones.length; i++) if (y + 36 >= zones[i].top && y + 36 < zones[i].bot) { z = zones[i]; break } if (z) { if (z.v[0] !== 'js') FC.hdTone(z.v[0], z.v[1]) } }
    else FC.hdTone('', y > 8 ? 'paper' : '');
  }
  addEventListener('scroll', onScroll, { passive: true }); addEventListener('load', function () { measure(); onScroll() }); addEventListener('resize', function () { measure(); onScroll() });
  FC.measureHd = function () { measure(); onScroll() };

  /* menyu */
  var bg = $('#burger'), mn = $('#mnav');
  if (bg) { bg.addEventListener('click', function () { var o = mn.hidden; mn.hidden = !o; bg.setAttribute('aria-expanded', o); FC.menuOpen = o; d.documentElement.style.overflow = o ? 'hidden' : ''; hd.classList.toggle('menu', o); if (o) { hd.dataset.keep = hd.dataset.tone || ''; hd.dataset.tone = 'light'; hd.dataset.bg = '' } else onScroll() }); mn.addEventListener('click', function (e) { if (e.target.closest('a')) bg.click() }); d.addEventListener('keydown', function (e) { if (e.key === 'Escape' && FC.menuOpen) { bg.click(); bg.focus() } }) }

  /* görünəndə açıl */
  if ('IntersectionObserver' in window) { var io = new IntersectionObserver(function (es) { es.forEach(function (e) { if (e.isIntersecting) { e.target.classList.add('in'); io.unobserve(e.target) } }) }, { rootMargin: '0px 0px -8% 0px' }); $$('.rv').forEach(function (el) { io.observe(el) }) } else $$('.rv').forEach(function (el) { el.classList.add('in') });

  /* hamar scroll yalnız siçanla */
  FC.reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;
  if (window.Lenis && !FC.reduce && matchMedia('(pointer: fine)').matches) {
    var lenis = FC.lenis = new Lenis({ duration: 1.05, anchors: true }); d.documentElement.classList.add('lenis');
    if (!d.querySelector('script[src*="gsap"]')) requestAnimationFrame(function raf(t) { lenis.raf(t); requestAnimationFrame(raf) });
  }
})();
