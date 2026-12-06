/* Ana səhifə: qəhvə seçicisi, sirop rəfi, GSAP səhnəsi (giriş → qovurma). GSAP yoxdursa adi düzülüş qalır. */
(function () {
  var FC = window.FC, $ = FC.$, $$ = FC.$$, d = document, root = d.documentElement;
  var motion = !!(window.gsap && window.ScrollTrigger) && !FC.reduce;
  if (!motion) root.classList.remove('motion');

  /* ── qəhvə seçicisi ── */
  var cofs = $$('.cof'), dots = $$('.ax-dot'), bagImgs = $$('.cof-bag img'), glow = $('.cof-bag .glow'), cur = 0;
  function size(c, b) {
    $$('.sz', c).forEach(function (x) { x.classList.toggle('on', x === b) });
    $('.pr', c).textContent = b.dataset.pr; var add = $('.add', c);
    ['k', 'n', 'l', 'p', 'i', 'id'].forEach(function (k) { add.dataset[k] = b.dataset[k] });
    bagImgs.forEach(function (im) { im.classList.toggle('on', im.dataset.g === b.dataset.g) });
  }
  function show(i) {
    i = (i + cofs.length) % cofs.length; if (i === cur && cofs[i].classList.contains('on') && glow.style.backgroundColor) return;
    cofs[cur].classList.remove('on'); cofs[cur].hidden = true; dots[cur].classList.remove('on'); dots[cur].setAttribute('aria-selected', 'false');
    cur = i; var c = cofs[i]; c.hidden = false; c.classList.add('on'); dots[i].classList.add('on'); dots[i].setAttribute('aria-selected', 'true');
    glow.style.backgroundColor = c.dataset.c; size(c, $('.sz.on', c));
  }
  if (cofs.length) {
    glow.style.backgroundColor = cofs[0].dataset.c;
    dots.forEach(function (b) { b.addEventListener('click', function () { show(+b.dataset.i) }) });
    $('.cof-arrow.prev').addEventListener('click', function () { show(cur - 1) }); $('.cof-arrow.next').addEventListener('click', function () { show(cur + 1) });
    $('#cofs').addEventListener('click', function (e) { var b = e.target.closest('.sz'); if (b) size(b.closest('.cof'), b) });
    $('#qehve').addEventListener('keydown', function (e) { if (e.key === 'ArrowLeft') show(cur - 1); if (e.key === 'ArrowRight') show(cur + 1) });
    var tx = null, st = $('#cofs');
    st.addEventListener('touchstart', function (e) { tx = e.touches[0].clientX }, { passive: true });
    st.addEventListener('touchend', function (e) { if (tx === null) return; var dx = e.changedTouches[0].clientX - tx; tx = null; if (Math.abs(dx) > 60) show(cur + (dx < 0 ? 1 : -1)) }, { passive: true });
  }

  /* ── sirop rəfi ── */
  var shelf = $('#shelf'), track = $('#strack'), bts = $$('.bt'), syr = $('.syrups'), sbn = $('#sbn'), sbv = $('#sbv'), lastTint = -1;
  function tintAt(i) { if (i === lastTint || !bts[i]) return; lastTint = i; var rgb = bts[i].dataset.rgb.split(','); syr.style.setProperty('--sbg', 'rgb(' + rgb.map(function (v) { v = +v; return Math.round(v + (255 - v) * .7) }).join(',') + ')') }
  function centerIdx(off) { var bw = bts[0].offsetWidth, pad = parseFloat(getComputedStyle(track).paddingLeft); return Math.max(0, Math.min(bts.length - 1, Math.floor((off + innerWidth / 2 - pad) / bw))) }
  function pick(b) {
    bts.forEach(function (x) { x.classList.toggle('on', x === b) }); var s = b.dataset, vs = JSON.parse(s.v);
    sbn.textContent = 'Syrup ' + s.name; sbv.innerHTML = '';
    vs.forEach(function (v) { var el = d.createElement('button'); el.type = 'button'; el.className = 'sbv'; if (v.s) { el.dataset.add = ''; el.dataset.k = v.k; el.dataset.id = s.id; el.dataset.n = 'Syrup ' + s.name; el.dataset.l = v.l; el.dataset.p = v.p; el.dataset.i = v.i; el.innerHTML = v.l + ' <em>' + FC.money(v.p) + '</em><i aria-hidden="true">+</i>'; el.setAttribute('aria-label', FC.t.add + ': ' + v.l) } else { el.disabled = true; el.textContent = v.l + ' · ' + FC.t.out } sbv.appendChild(el) });
    lastTint = -1; tintAt(bts.indexOf(b));
  }
  if (shelf) {
    bts.forEach(function (b) { b.addEventListener('click', function () { pick(b) }) });
    tintAt(centerIdx(0));
    var tk = false; shelf.addEventListener('scroll', function () { if (tk) return; tk = true; requestAnimationFrame(function () { tk = false; tintAt(centerIdx(shelf.scrollLeft)) }) }, { passive: true });
  }

  /* video: səhifə yüklənəndən sonra */
  var vid = $('#hvid');
  addEventListener('load', function () { if (vid && !FC.reduce) { vid.src = vid.dataset.src; var p = vid.play(); if (p && p.catch) p.catch(function () { }) } });
  if (!motion) return;

  gsap.registerPlugin(ScrollTrigger);
  if (FC.lenis) { FC.lenis.on('scroll', ScrollTrigger.update); gsap.ticker.add(function (t) { FC.lenis.raf(t * 1000) }); gsap.ticker.lagSmoothing(0) }
  var pin = $('#pin'), disc = $('#disc'), copy = $('#hcopy'), bags = $('#bags'), roast = $('#roast'), send = $('#send'), hint = $('#hint'), branch = $('.branch');
  var sts = $$('.r-st'), bn = $$('.bn'), cv = $('#cv'), cvm = $('#cvm'), cvd = $('#cvd'), rn = $('#rn'), ring = $('.ring'), dsc = $('.disc');
  var BG = ['#646C38', '#B3B992', '#E0C07C', '#C08247', '#5A3421', '#21130D'], INK = '#21130D', CREAM = '#F7F0E1';
  var S0 = 1.2, L = 1.5, C0 = 1.0, CL = 7.2;
  function mob() { return innerWidth <= 1020 }
  function geo() {
    var W = innerWidth, H = pin.offsetHeight, D = disc.offsetWidth, pad = Math.max(20, Math.min(W * .05, 96));
    return mob() ? { hx: 0, hy: H * .3, rx: 0, ry: -(H / 2 - 64 - D * .16 - D / 2), es: 2.3 } : { hx: W / 2 - pad - D * .66, hy: H * .03, rx: -(W / 2 - pad - D * .62), ry: 0, es: 2.5 };
  }
  var len = cv.getTotalLength(); cv.style.strokeDasharray = len;
  var fr = [0, 1, 2, 3, 4].map(function (i) { return (S0 + i * L + .25 - C0) / CL });
  fr.forEach(function (f) { var p = cv.getPointAtLength(len * f), c = d.createElementNS('http://www.w3.org/2000/svg', 'circle'); c.setAttribute('cx', p.x); c.setAttribute('cy', p.y); c.setAttribute('r', 5); cvd.appendChild(c) });
  var cds = $$('circle', cvd);
  function curve(p) { var pt = cv.getPointAtLength(len * p); cvm.setAttribute('cx', pt.x); cvm.setAttribute('cy', pt.y); cds.forEach(function (c, i) { c.classList.toggle('f', p >= fr[i]) }) }
  curve(0);

  var tl = gsap.timeline({ defaults: { ease: 'none' }, scrollTrigger: { trigger: '#stage', start: 'top top', end: function () { return '+=' + Math.round(innerHeight * 4.6) }, pin: pin, scrub: FC.lenis ? true : .5, invalidateOnRefresh: true, anticipatePin: 1, onUpdate: upd } });
  var lastN = 0, lastTone = '';
  function upd() {
    var t = tl.time(), n = Math.max(0, Math.min(4, Math.floor((t - S0 + .05) / L))) + 1;
    if (n !== lastN) { lastN = n; rn.textContent = n }
    var tone = t < .7 || t > S0 + 3 * L - .2 ? 'light' : ''; if (tone !== lastTone) { lastTone = tone; FC.hdTone(tone, '') }
    if (vid && vid.src) { if (t > 1.3 && !vid.paused) vid.pause(); else if (t <= 1.3 && vid.paused) { var p = vid.play(); if (p && p.catch) p.catch(function () { }) } }
  }
  gsap.set(roast, { autoAlpha: 0, x: 70, color: INK }); gsap.set(sts, { autoAlpha: 0, y: 44 }); gsap.set(send, { autoAlpha: 0, y: 60 }); gsap.set(bn.slice(1), { opacity: 0 });
  gsap.set(dsc, { opacity: 1 }); gsap.set(pin, { backgroundColor: BG[0] }); gsap.set(disc, { color: CREAM }); gsap.set(cv, { strokeDashoffset: len });
  /* yalnız ilk tween fromTo-dur (funksiya dəyərləri); qalanları to() — başlanğıc yuxarıdakı set-lərdən gəlir */
  tl.fromTo(disc, { x: function () { return geo().hx }, y: function () { return geo().hy } }, { x: function () { return geo().rx }, y: function () { return geo().ry }, duration: 1.2, ease: 'power2.inOut' }, 0)
    .to(copy, { autoAlpha: 0, x: -90, duration: .7, ease: 'power1.in' }, 0)
    .to(bags, { y: function () { return innerHeight * .75 }, rotation: 7, autoAlpha: 0, duration: .9, ease: 'power1.in' }, 0)
    .to(hint, { autoAlpha: 0, duration: .25 }, 0)
    .to(branch, { opacity: 0, duration: .6 }, 0)
    .to(pin, { backgroundColor: BG[1], duration: .9 }, .25)
    .to(vid, { autoAlpha: 0, duration: .55 }, .5)
    .to(disc, { color: INK, duration: .4 }, .6)
    .to(roast, { autoAlpha: 1, x: 0, duration: .55, ease: 'power2.out' }, .75)
    .to(sts[0], { autoAlpha: 1, y: 0, duration: .4, ease: 'power2.out' }, .85)
    .to(cv, { strokeDashoffset: 0, duration: CL, onUpdate: function () { curve(this.progress()) } }, C0);
  for (var i = 1; i < 5; i++) {
    var T = S0 + i * L;
    tl.to(sts[i - 1], { autoAlpha: 0, y: -34, duration: .3 }, T - .4)
      .to(sts[i], { autoAlpha: 1, y: 0, duration: .38, ease: 'power2.out' }, T - .08)
      .to(bn[i], { opacity: 1, duration: .75 }, T - .4)
      .to(pin, { backgroundColor: BG[i + 1], duration: .75 }, T - .4);
    if (i === 3) tl.to([roast, disc], { color: CREAM, duration: .35 }, T - .2);
  }
  var E = S0 + 5 * L;
  tl.to(roast, { autoAlpha: 0, duration: .4 }, E)
    .to(ring, { opacity: 0, duration: .35 }, E)
    .to(disc, { x: 0, y: function () { return pin.offsetHeight * .46 }, scale: function () { return geo().es }, duration: 1.15, ease: 'power2.inOut' }, E + .05)
    .to(dsc, { opacity: .5, duration: .8 }, E + .3)
    .to(send, { autoAlpha: 1, y: 0, duration: .65, ease: 'power2.out' }, E + .4)
    .to({}, { duration: .35 });

  /* sirop rəfi: enli ekranda scroll ilə üfüqi keçir */
  if (shelf && matchMedia('(pointer: fine)').matches && innerWidth > 1020) {
    shelf.classList.add('pin');
    var dist = function () { return Math.max(0, track.scrollWidth - innerWidth) };
    gsap.to(track, { x: function () { return -dist() }, ease: 'none', scrollTrigger: { trigger: '#spin', start: 'top top', end: function () { return '+=' + Math.round(innerHeight * 1.8) }, pin: true, scrub: true, invalidateOnRefresh: true, anticipatePin: 1, onUpdate: function (s) { tintAt(centerIdx(s.progress * dist())) } } });
  }
  /* biznes fotoları: yüngül paralaks */
  $$('[data-par]').forEach(function (im) { var p = +im.dataset.par; gsap.fromTo(im, { y: -p }, { y: p, ease: 'none', scrollTrigger: { trigger: im.parentNode, start: 'top bottom', end: 'bottom top', scrub: true } }) });
  ScrollTrigger.addEventListener('refresh', function () { FC.measureHd(); upd() });
  if (d.fonts && d.fonts.ready) d.fonts.ready.then(function () { ScrollTrigger.refresh() });
  addEventListener('load', function () { ScrollTrigger.refresh() });
})();
