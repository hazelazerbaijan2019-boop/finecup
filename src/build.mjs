// node src/build.mjs → site/   (HTML-i əllə dəyişmə)
import fs from 'fs'; import path from 'path'; import crypto from 'crypto';
import { T, NOTES, LANGS } from './i18n.mjs';

const P = JSON.parse(fs.readFileSync('src/data/products.json', 'utf8'));
const COL = JSON.parse(fs.readFileSync('src/data/colors.json', 'utf8'));
const SITE = { url: 'https://finecup.az', phone: '+994 55 229 55 22', tel: '+994552295522', wa: '994552295522', email: 'info@finecup.az',
  ig: 'https://www.instagram.com/finecup.coffee.roasters/', fb: 'https://www.facebook.com/people/Fine-Cup-Roasters/100077129503818/', maps: 'https://maps.app.goo.gl/yr5EtgZUP83jMAv8A' };

// schema.org: ünvan küçəsi məlum deyil, uydurmuruq — yalnız şəhər
const ORG = { '@context': 'https://schema.org', '@type': 'Store', '@id': SITE.url + '/#org', name: 'Fine Cup Coffee Roasters', url: SITE.url, logo: SITE.url + '/assets/img/logo.svg', image: SITE.url + '/media/ph/cups-blue.webp',
  telephone: SITE.tel, email: SITE.email, hasMap: SITE.maps, sameAs: [SITE.ig, SITE.fb], address: { '@type': 'PostalAddress', addressLocality: 'Baku', addressCountry: 'AZ' } };
const out = 'site';
fs.rmSync(out, { recursive: true, force: true });
fs.cpSync('src/static', out, { recursive: true });
fs.cpSync('media', out + '/media', { recursive: true });
const ver = crypto.createHash('md5').update(['css/site.css', 'js/core.js', 'js/home.js', 'js/shop.js', 'js/club.js'].map(f => fs.readFileSync('src/static/assets/' + f)).join('')).digest('hex').slice(0, 8);

const esc = s => String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/"/g, '&quot;');
const li = { az: 0, en: 1, ru: 2 };
const money = n => (Number.isInteger(n) ? String(n) : n.toFixed(2).replace('.', ','));
const price = (n, t) => `${money(n)} ${t.cur}`;
const lab = (l, t) => l.replace(/^(\d+)(g|kg|ml|l|pcs)$/, (m, n, u) => `${n} ${t.unit[u]}`);
const from = (g, t) => g.variants.length > 1 ? `${t.fromPre}${price(g.from, t)}${t.from}` : price(g.from, t);
const mver = crypto.createHash('md5').update(fs.readdirSync('media/p').map(f => f + fs.statSync('media/p/' + f).size).join('')).digest('hex').slice(0, 6);
const pimg = n => `/media/p/${n}.webp?v=${mver}`;
const arrow = '<svg class="ar" viewBox="0 0 20 20" aria-hidden="true"><path d="M4 10h11M10.5 5.5 15 10l-4.5 4.5" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round"/></svg>';

// sirop rəngi: etiketdən; fon üçün açıq ton
const syrups = P.filter(g => g.sub === 'syrup').map(g => { const c = COL[g.img] || COL[g.variants[0].img] || { h: 30, s: 30, rgb: [200, 170, 130] }; return { ...g, c }; })
  .sort((a, b) => ((a.c.h + 40) % 360) - ((b.c.h + 40) % 360));
const pastel = (rgb, k = .8) => '#' + rgb.map(v => Math.round(v + (255 - v) * k).toString(16).padStart(2, '0')).join('');
const tint = g => g.cat === 'sirop' && COL[g.img] ? pastel(COL[g.img].rgb, .82) : ({ qehve: '#ECE8DD', kapsula: '#E6E3D2', avadanliq: '#EDE6DA', sokolad: '#F0E2D2', kimyevi: '#E3E9E4' }[g.cat] || '#ECE8DD');
const coffees = P.filter(g => g.cat === 'qehve');
const noteC = g => g.profile ? NOTES[g.profile.notes[0]][3] : '#C9B9A0';
const kindLabel = (g, t) => g.kind === 'origin' ? `${t.cof.origin} · ${g.origin}` : g.kind === 'blend' ? t.cof.blend : g.kind === 'decaf' ? t.cof.decaf : /robusta/i.test(g.name) ? t.cof.robusta : 'Fine Cup';
const addAttrs = (g, v, t) => `data-add data-k="${v.wid}" data-id="${g.id}" data-n="${esc(g.cat === 'sirop' && g.sub === 'syrup' ? 'Syrup ' + g.name : g.name)}" data-l="${esc(lab(v.label, t))}" data-p="${v.price}" data-i="${v.img}"`;

function head(t, lang, p, title, desc, { img = '/media/ph/cups-blue.webp', noindex = false, ld = [] } = {}) {
  const alt = LANGS.map(l => `<link rel="alternate" hreflang="${l}" href="${SITE.url}${T[l].base}${p}">`).join('') + `<link rel="alternate" hreflang="x-default" href="${SITE.url}${p}">`;
  const ogl = { az: 'az_AZ', en: 'en_US', ru: 'ru_RU' }[lang];
  return `<!doctype html><html lang="${t.htmlLang}"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1">
<title>${esc(title)}</title><meta name="description" content="${esc(desc)}">
<link rel="canonical" href="${SITE.url}${t.base}${p}">${alt}
<meta property="og:title" content="${esc(title)}"><meta property="og:description" content="${esc(desc)}"><meta property="og:image" content="${SITE.url}${img.split('?')[0]}"><meta property="og:type" content="website"><meta property="og:url" content="${SITE.url}${t.base}${p}"><meta property="og:locale" content="${ogl}"><meta property="og:site_name" content="Fine Cup Coffee Roasters"><meta name="twitter:card" content="summary_large_image">${noindex ? '<meta name="robots" content="noindex">' : ''}${[ORG, ...ld].map(o => `<script type="application/ld+json">${JSON.stringify(o).replace(/</g, '\\u003c')}</script>`).join('')}
<meta name="theme-color" content="#5F6836"><link rel="icon" href="/assets/img/favicon.svg" type="image/svg+xml">
<link rel="preload" href="/assets/fonts/lit-lat.woff2" as="font" type="font/woff2" crossorigin><link rel="preload" href="/assets/fonts/onest-latin.woff2" as="font" type="font/woff2" crossorigin>
<link rel="stylesheet" href="/assets/css/site.css?v=${ver}">
<script>window.__errs=[];addEventListener('error',function(e){__errs.push(String(e.message))});document.documentElement.classList.add('js');if(!matchMedia('(prefers-reduced-motion: reduce)').matches&&document.documentElement.dataset.m!=='0')document.documentElement.classList.add('motion')</script></head>`;
}

function chrome(t, lang, p, cls) {
  const u = x => t.base + x;
  const nav = [[u('/#qehve'), t.nav.coffee], [u('/#sirop'), t.nav.syrup], [u('/kataloq/'), t.nav.shop], [u('/biznes/'), t.nav.biz], [u('/haqqimizda/'), t.nav.about]];
  const langs = LANGS.map(l => `<a href="${T[l].base}${p}"${l === lang ? ' aria-current="true"' : ''} lang="${l}">${l.toUpperCase()}</a>`).join('');
  const header = `<header class="hd" id="hd"><a class="hd-logo" href="${u('/')}" aria-label="Fine Cup"><span class="mark"></span><span class="wm" lang="en">Fine Cup</span></a>
<nav class="hd-nav" aria-label="${esc(t.nav.menu)}">${nav.map(n => `<a href="${n[0]}">${n[1]}</a>`).join('')}</nav>
<div class="hd-r"><div class="lang">${langs}</div><a class="hd-club" href="${u('/klub/')}" aria-label="Fine Cup Club"><svg viewBox="0 0 24 24" aria-hidden="true"><circle cx="12" cy="12" r="8.2" fill="none" stroke="currentColor" stroke-width="1.6"/><circle cx="12" cy="12" r="4.6" fill="none" stroke="currentColor" stroke-width="1.3" stroke-dasharray="2 2"/></svg><b id="clb" hidden></b></a><a class="hd-cart" href="${u('/sebet/')}" aria-label="${esc(t.nav.cart)}"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M5 8h14l-1.2 11H6.2L5 8Zm4 0V6.5a3 3 0 0 1 6 0V8" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linejoin="round"/></svg><b id="cc" hidden>0</b></a>
<button class="hd-burger" id="burger" aria-label="${esc(t.nav.menu)}" aria-expanded="false"><i></i><i></i></button></div></header>
<div class="mnav" id="mnav" hidden><nav>${nav.map(n => `<a href="${n[0]}">${n[1]}</a>`).join('')}<a href="${u('/sebet/')}">${t.nav.cart}</a><a href="${u('/klub/')}" lang="en">Fine Cup Club</a></nav><div class="lang">${langs}</div><a class="mnav-tel" href="tel:${SITE.tel}">${SITE.phone}</a></div>`;
  const footer = `<footer class="ft"><div class="wrap ft-in">
<div class="ft-seal" aria-hidden="true"><span class="mark"></span></div>
<div class="ft-a"><p class="ft-tag">${t.foot.tag}</p><a class="ft-tel" href="tel:${SITE.tel}">${SITE.phone}</a><a class="ft-mail" href="mailto:${SITE.email}">${SITE.email}</a></div>
<div class="ft-c"><p class="kick">${t.foot.pages}</p>${nav.map(n => `<a href="${n[0]}">${n[1]}</a>`).join('')}</div>
<div class="ft-c"><p class="kick">${t.foot.contact}</p><a href="https://wa.me/${SITE.wa}" rel="noopener" target="_blank">WhatsApp</a><a href="${SITE.ig}" rel="noopener" target="_blank">Instagram</a><a href="${SITE.fb}" rel="noopener" target="_blank">Facebook</a><a href="${SITE.maps}" rel="noopener" target="_blank">${t.foot.map}</a></div>
<div class="ft-b"><span>${t.foot.rights}</span><span lang="en">Roasted in Baku</span><div class="lang">${langs}</div></div></div></footer>`;
  const fc = { lang, base: t.base, cur: t.cur, wa: SITE.wa, t: { added: t.shop.added, view: t.shop.view, remove: t.cart.remove, less: t.cart.less, more: t.cart.more, total: t.cart.total, empty: t.cart.empty, go: t.cart.go, hello: t.cart.hello, name: t.cart.name, phone: t.cart.phone, addr: t.cart.addr, note: t.cart.note, add: t.shop.add, out: t.shop.out } };
  return { header, footer, fc };
}

function page(t, lang, p, { title, desc, body, cls = '', js = [], meta }) {
  const c = chrome(t, lang, p, cls);
  const html = `${head(t, lang, p, title, desc || t.desc, meta)}<body class="${cls}"><a class="skip" href="#main">${t.skip}</a>${c.header}<main id="main" tabindex="-1">${body}</main>${c.footer}
<div class="toast" id="toast" role="status" hidden></div>
<script>window.FC=${JSON.stringify(c.fc)}</script>
${['vendor/lenis.js', 'js/core.js', 'js/club.js', ...js].map(f => `<script src="/assets/${f}${f.startsWith('vendor') ? '' : '?v=' + ver}" defer></script>`).join('')}</body></html>`;
  const f = path.join(out, t.base, p, 'index.html'); fs.mkdirSync(path.dirname(f), { recursive: true }); fs.writeFileSync(f, html);
}

/* ───────── Ana səhifə ───────── */
function home(t, lang) {
  const u = x => t.base + x, h = t.hero, r = t.roast, c = t.cof;
  const ring = (h.ring + h.ring).trim();
  const stage = `<section class="stage" id="stage" data-hd="js"><div class="stage-pin" id="pin">
<div class="branch" aria-hidden="true"></div>
<div class="hero-copy" id="hcopy"><p class="kick"><span lang="en">${h.kicker}</span></p><h1>${h.h1}</h1><p class="lead">${h.lead}</p>
<div class="cta"><a class="btn btn-red" href="#qehve">${h.cta1}${arrow}</a><a class="btn btn-line" href="${u('/biznes/')}">${h.cta2}</a></div>
<ul class="facts">${[h.f1, h.f2, h.f3].map(f => `<li><b>${f[0]}</b><span>${f[1]}</span></li>`).join('')}</ul></div>
<div class="disc-wrap" id="disc"><svg class="ring" viewBox="0 0 500 500" aria-hidden="true"><defs><path id="rp" d="M250 250m-236 0a236 236 0 1 1 472 0a236 236 0 1 1-472 0"/></defs><text><textPath href="#rp" textLength="1470">${ring}</textPath></text></svg>
<div class="disc"><div class="disc-spin">${[1, 2, 3, 4, 5].map(i => `<img class="bn bn${i}" src="/media/beans-${i}.webp" alt="" width="830" height="830"${i > 1 ? ' loading="lazy"' : ''} decoding="async">`).join('')}</div>
<video class="disc-video" id="hvid" muted loop playsinline preload="none" poster="/media/hero-poster.webp" data-src="/media/hero.mp4"></video></div></div>
<div class="bags" id="bags" aria-hidden="true"><img class="bg3" src="/media/bag-1000.webp" alt="" width="473" height="900"><img class="bg2" src="/media/bag-500.webp" alt="" width="595" height="900"><img class="bg1" src="/media/bag-200.webp" alt="" width="905" height="900"></div>
<div class="roast" id="roast"><p class="kick r-label">${r.label} <b id="rn">1</b>/5</p>
<div class="r-stages">${r.st.map((s, i) => `<div class="r-st${i ? '' : ' on'}"><img class="r-th" src="/media/beans-${i + 1}.webp" alt="" loading="lazy" width="830" height="830"><h2>${s[0]}</h2><p>${s[1]}</p></div>`).join('')}</div>
<div class="r-graph"><svg viewBox="0 0 600 230" aria-hidden="true"><path class="ax" d="M14 8v204h578"/><text class="axt" x="22" y="20">${r.temp}</text><text class="axt" x="592" y="204" text-anchor="end">${r.time}</text>
<path class="cv0" d="M14 70C40 150 66 172 100 166C190 150 300 96 400 68S540 34 590 24"/><path class="cv" id="cv" d="M14 70C40 150 66 172 100 166C190 150 300 96 400 68S540 34 590 24"/><g id="cvd"></g><circle id="cvm" r="7"/></svg>
<figure class="r-panel"><img src="/media/ph/panel-s.webp" alt="${esc(r.cap)}" loading="lazy" width="560" height="700"><figcaption>${r.cap}</figcaption></figure></div></div>
<div class="stage-end" id="send"><p>${r.end1}</p><p><i>${r.end2}</i></p></div>
<p class="hint" id="hint">${h.hint}<svg viewBox="0 0 12 20" aria-hidden="true"><path d="M6 1v17M1.5 13.5 6 18l4.500-4.500" fill="none" stroke="currentColor" stroke-width="1.5" stroke-linecap="round"/></svg></p>
</div></section>`;

  const bars = g => g.profile ? `<dl class="bars">${[['acid', c.acid], ['bitter', c.bitter], ['sweet', c.sweet], ['body', c.body]].map(([k, l]) => `<div><dt>${l}</dt><dd aria-label="${g.profile[k]}/5">${[1, 2, 3, 4, 5].map(i => `<i${i <= g.profile[k] ? ' class="f"' : ''}></i>`).join('')}</dd><span>${g.profile[k]}/5</span></div>`).join('')}</dl>` : `<p class="noprof">${c.noprof}</p>`;
  const cofs = coffees.map((g, i) => { const d = Math.min(1, g.variants.length - 1), v = g.variants[d]; return `<article class="cof${i ? '' : ' on'}" data-i="${i}" data-c="${noteC(g)}"${i ? ' hidden' : ''}>
<div class="cof-l"><p class="kick">${kindLabel(g, t)}</p><h3 lang="en">${g.name}</h3>
${g.profile ? `<ul class="notes" aria-label="${esc(c.notes)}">${g.profile.notes.map(n => `<li style="--c:${NOTES[n][3]}">${NOTES[n][li[lang]]}</li>`).join('')}</ul><p class="roastb">${c.roast}: <b>${c[g.profile.roast]}</b></p>` : ''}</div>
<div class="cof-r">${bars(g)}
<div class="sizes" role="group" aria-label="${esc(t.shop.size)}">${g.variants.map((x, j) => `<button type="button" class="sz${j === d ? ' on' : ''}" data-g="${x.label}" data-pr="${price(x.price, t)}" ${addAttrs(g, x, t).replace('data-add ', '')}>${lab(x.label, t)}</button>`).join('')}</div>
<div class="buy"><span class="pr">${price(v.price, t)}</span><button type="button" class="btn btn-red add" ${addAttrs(g, v, t)}>${t.shop.add}</button><a class="lnk" href="${u('/m/' + g.id + '/')}">${t.shop.more}${arrow}</a></div></div></article>`; }).join('');
  const coffee = `<section class="coffees" id="qehve" data-hd="light,esp"><div class="wrap">
<header class="sec-head rv"><h2>${c.h2}</h2><p>${c.sub}</p></header>
<div class="axis rv"><span class="ax-l">${c.left}</span><div class="ax-line" role="tablist">${coffees.map((g, i) => `<button type="button" class="ax-dot${i ? '' : ' on'}${g.profile ? '' : ' np'}" role="tab" aria-selected="${!i}" data-i="${i}" style="--c:${noteC(g)}"><span lang="en">${g.name}</span></button>`).join('')}</div><span class="ax-r">${c.right}</span></div>
<div class="cof-stage rv" id="cofs"><div class="cof-bag" aria-hidden="true"><span class="glow"></span><img data-g="200g" src="/media/bag-200.webp" alt="" loading="lazy" width="905" height="900"><img data-g="500g" class="on" src="/media/bag-500.webp" alt="" loading="lazy" width="595" height="900"><img data-g="1kg" src="/media/bag-1000.webp" alt="" loading="lazy" width="473" height="900"></div>
<div class="cof-panels">${cofs}</div>
<button type="button" class="cof-arrow prev" aria-label="${esc(c.prev)}">${arrow}</button><button type="button" class="cof-arrow next" aria-label="${esc(c.next)}">${arrow}</button></div>
<p class="cof-foot"><span>${c.bag}</span><a class="lnk" href="${u('/kataloq/?c=qehve')}">${c.all}${arrow}</a></p></div></section>`;

  const s = t.syr;
  const syr = `<section class="syrups" id="sirop" data-hd=","><div class="syr-pin" id="spin">
<header class="sec-head wrap"><h2>${s.h2}</h2><p>${s.sub}</p></header>
<div class="shelf" id="shelf"><div class="shelf-track" id="strack">${syrups.map(g => { const v = g.variants[g.variants.length - 1]; return `<button type="button" class="bt" data-rgb="${g.c.rgb.join(',')}" data-name="${esc(g.name)}" data-href="${u('/m/' + g.id + '/')}" data-v='${JSON.stringify(g.variants.map(x => ({ k: x.wid, l: lab(x.label, t), p: x.price, i: x.img, s: x.stock })))}' data-id="${g.id}"><img src="${pimg(v.img)}" alt="" loading="lazy" width="640" height="640"><span lang="en">${g.name}</span></button>`; }).join('')}</div></div>
<div class="syr-bar wrap" id="sbar"><div class="sb-info"><b id="sbn" lang="en"></b><span id="sbh">${s.drag}${arrow}</span></div><div class="sb-v" id="sbv"></div>
<div class="sb-l"><a class="lnk" href="${u('/kataloq/?c=sirop')}">${s.all}${arrow}</a><a class="lnk" href="${u('/kataloq/?c=sirop&s=pure')}">${s.pure}${arrow}</a></div></div>
</div></section>`;

  const m = t.more;
  // plitədə: stokda olanlar, bahalıdan ucuza (obyektiv qayda)
  const pick = (f, n = 3) => { const a = P.filter(f).sort((x, y) => y.from - x.from); return [...a.filter(g => g.stock), ...a.filter(g => !g.stock)].slice(0, n); };
  const tiles = [
    ['kap', t.cat.kapsula, m.kapsula, '?c=kapsula', g => g.cat === 'kapsula', 4],
    ['mok', t.cat.avadanliq, m.moka, '?c=avadanliq', g => g.cat === 'avadanliq' && g.sub !== 'cups', 3],
    ['cup', t.sub.cups, m.cups, '?c=avadanliq&s=cups', g => g.sub === 'cups', 3],
    ['cho', t.cat.sokolad, m.sokolad, '?c=sokolad', g => g.cat === 'sokolad', 2],
    ['cle', t.cat.kimyevi, m.kimyevi, '?c=kimyevi', g => g.cat === 'kimyevi', 2],
  ];
  const more = `<section class="more" id="avadanliq" data-hd=",paper"><div class="wrap"><header class="sec-head rv"><h2>${m.h2}</h2></header>
<div class="mos">${tiles.map(([k, a, b, q, f, n]) => `<a class="tile t-${k} rv" href="${u('/kataloq/' + q)}"><div class="t-txt"><h3>${a}</h3><p>${b}</p><span class="t-n">${P.filter(f).length} ${m.n}${arrow}</span></div><div class="t-img" style="--n:${n}">${pick(f, n).map(g => `<img src="${pimg(g.img)}" alt="${esc(g.name)}" loading="lazy" width="640" height="640">`).join('')}</div></a>`).join('')}</div></div></section>`;

  const b = t.biz;
  const biz = `<section class="biz" id="biznes" data-hd="light,olive"><div class="wrap biz-in">
<div class="biz-t rv"><p class="kick">${b.kicker}</p><h2>${b.h2}</h2><p class="lead">${b.short}</p>
<ul class="pts">${b.pts.map(x => `<li>${x}</li>`).join('')}</ul><a class="btn btn-cream" href="${u('/biznes/')}">${b.cta}${arrow}</a></div>
<div class="biz-ph" aria-hidden="true"><img class="ph1" data-par="-40" src="/media/ph/cups-blue.webp" alt="" loading="lazy" width="1100" height="1369"><img class="ph2" data-par="50" src="/media/ph/roaster-s.webp" alt="" loading="lazy" width="560" height="700"><img class="ph3" data-par="-70" src="/media/ph/sacks-s.webp" alt="" loading="lazy" width="560" height="700"></div></div></section>`;

  const pl = t.place;
  const place = `<section class="place" data-hd=",paper"><div class="wrap place-in"><div class="place-ph rv"><img src="/media/ph/pour.webp" alt="" loading="lazy" width="1100" height="1375"><img src="/media/ph/latte-s.webp" alt="" loading="lazy" width="560" height="700"></div>
<div class="place-t rv"><h2>${pl.h2}</h2><p class="lead">${pl.p}</p><a class="btn btn-ink" href="${SITE.maps}" target="_blank" rel="noopener">${pl.cta}${arrow}</a><a class="lnk" href="${u('/haqqimizda/')}">${t.nav.about}${arrow}</a></div></div></section>`;

  page(t, lang, '/', { title: t.title, cls: 'home', body: stage + coffee + syr + more + biz + place, js: ['vendor/gsap.js', 'vendor/ScrollTrigger.js', 'js/home.js'] });
}

/* ───────── Kataloq ───────── */
const card = (g, t) => `<a class="pc${g.stock ? '' : ' off'}" href="${t.base}/m/${g.id}/" data-cat="${g.cat}" data-sub="${g.sub || ''}" data-n="${esc(g.name.toLowerCase())}"><div class="pc-img${g.cat === 'qehve' ? ' dk' : ''}" style="--t:${tint(g)};--gc:${noteC(g)}"><img src="${pimg(g.img)}" alt="${esc(g.name)}" loading="lazy" width="640" height="640"></div>
<h3 lang="en">${g.name}</h3>${g.cat === 'qehve' && g.profile ? `<p class="pc-m">${g.profile.notes.map(n => NOTES[n][li[t.htmlLang]]).join(', ')}</p>` : g.sugarfree ? `<p class="pc-m">${t.syr.sf}</p>` : ''}<p class="pc-p">${g.stock ? from(g, t) : t.shop.out}</p></a>`;
const SUBO = ['syrup', 'pure', 'topping', 'moka', 'grinder', 'brew', 'filter', 'cups', 'machine', ''];
const groupsOf = cat => { const a = P.filter(g => g.cat === cat).sort((x, y) => y.stock - x.stock), subs = [...new Set(a.map(g => g.sub || ''))].sort((x, y) => SUBO.indexOf(x) - SUBO.indexOf(y)); return subs.map(sv => [sv, cat === 'sirop' && sv === 'syrup' ? syrups : a.filter(g => (g.sub || '') === sv)]); };
const CATS = ['qehve', 'sirop', 'kapsula', 'avadanliq', 'sokolad', 'kimyevi'];
function shop(t, lang) {
  const s = t.shop;
  const body = `<section class="shop"><div class="wrap"><header class="pg-head"><h1>${s.h1}</h1>
<div class="tabs" id="tabs"><a href="?" data-c="" class="on">${s.all} <sup>${P.length}</sup></a>${CATS.map(k => `<a href="?c=${k}" data-c="${k}">${t.cat[k]} <sup>${P.filter(g => g.cat === k).length}</sup></a>`).join('')}</div>
<label class="srch"><svg viewBox="0 0 20 20" aria-hidden="true"><circle cx="9" cy="9" r="5.5" fill="none" stroke="currentColor" stroke-width="1.6"/><path d="m13.500 13.500 4 4" stroke="currentColor" stroke-width="1.6" stroke-linecap="round"/></svg><input id="q" type="search" placeholder="${esc(s.search)}" aria-label="${esc(s.search)}"></label></header>
${CATS.map(k => `<section class="cat" data-cat="${k}" id="c-${k}"><h2>${t.cat[k]}</h2>${groupsOf(k).map(([sv, a]) => `<div class="sub" data-sub="${sv}">${sv && groupsOf(k).length > 1 ? `<h3 class="sub-h">${t.sub[sv] || ''}</h3>` : ''}<div class="grid">${a.map(g => card(g, t)).join('')}</div></div>`).join('')}</section>`).join('')}
<p class="none" id="none" hidden>${s.none}</p></div></section>`;
  page(t, lang, '/kataloq/', { title: `${s.title} — Fine Cup`, cls: 'inner', body, js: ['js/shop.js'] });
}

/* ───────── Məhsul ───────── */
function product(g, t, lang) {
  const s = t.shop, c = t.cof, u = x => t.base + x;
  const sameAll = g.cat === 'sirop' && g.sub === 'syrup' ? syrups : P.filter(x => x.cat === g.cat && (x.sub || '') === (g.sub || ''));
  const ix = sameAll.findIndex(x => x.id === g.id); const same = [];
  for (let d = 1; same.length < 4 && d < sameAll.length; d++) { const x = sameAll[(ix + d) % sameAll.length]; if (x.id !== g.id && !same.includes(x)) same.push(x); }
  const d = Math.max(0, g.variants.findIndex(v => v.stock)), v = g.variants[Math.min(d || (g.cat === 'qehve' && g.variants[1]?.stock ? 1 : 0), g.variants.length - 1)];
  const nm = g.cat === 'sirop' && g.sub === 'syrup' ? 'Syrup ' + g.name : g.name;
  const prof = g.profile ? `<ul class="notes">${g.profile.notes.map(n => `<li style="--c:${NOTES[n][3]}">${NOTES[n][li[lang]]}</li>`).join('')}</ul>
<dl class="bars">${[['acid', c.acid], ['bitter', c.bitter], ['sweet', c.sweet], ['body', c.body]].map(([k, l]) => `<div><dt>${l}</dt><dd>${[1, 2, 3, 4, 5].map(i => `<i${i <= g.profile[k] ? ' class="f"' : ''}></i>`).join('')}</dd><span>${g.profile[k]}/5</span></div>`).join('')}</dl><p class="roastb">${c.roast}: <b>${c[g.profile.roast]}</b></p>` : '';
  const body = `<section class="prod"><div class="wrap prod-in"><div class="prod-img${g.cat === 'qehve' ? ' dk' : ''}" style="--t:${tint(g)};--gc:${noteC(g)}"><img id="pimg" src="${pimg(v.img)}" alt="${esc(nm)}" width="640" height="640"></div>
<div class="prod-t"><a class="lnk back" href="${u('/kataloq/?c=' + g.cat)}">${arrow}${t.cat[g.cat]}</a><p class="kick">${g.cat === 'qehve' ? kindLabel(g, t) : (t.sub[g.sub] || t.cat[g.cat])}</p><h1 lang="en">${nm}</h1>${prof}
${g.variants.length > 1 || v.label ? `<div class="sizes" id="psz" role="group" aria-label="${esc(s.size)}">${g.variants.map(x => `<button type="button" class="sz${x === v ? ' on' : ''}${x.stock ? '' : ' off'}" data-pr="${price(x.price, t)}" data-stock="${x.stock ? 1 : 0}" ${addAttrs(g, x, t).replace('data-add ', '')}>${lab(x.label, t) || '1'}</button>`).join('')}</div>` : ''}
<div class="buy"><span class="pr" id="ppr">${price(v.price, t)}</span>
<button type="button" class="btn btn-red add" id="padd" ${addAttrs(g, v, t)}${v.stock ? '' : ' hidden'}>${s.add}</button>
<a class="btn btn-ink" id="pask" href="https://wa.me/${SITE.wa}?text=${encodeURIComponent(s.askMsg + ' ' + nm)}" target="_blank" rel="noopener"${v.stock ? ' hidden' : ''}>${s.ask}</a></div>
<p class="stock${v.stock ? '' : ' off'}" id="pst" data-out="${esc(s.out)}">${v.stock ? '' : s.out}</p></div></div>
<div class="wrap same"><h2>${s.same}</h2><div class="grid">${same.map(x => card(x, t)).join('')}</div></div></section>`;
  const pdesc = [nm, g.profile ? g.profile.notes.map(n => NOTES[n][li[lang]]).join(', ') : t.cat[g.cat], from(g, t), 'Fine Cup Coffee Roasters'].join(' · ');
  const url = SITE.url + t.base + `/m/${g.id}/`;
  const ld = [{ '@context': 'https://schema.org', '@type': 'Product', name: nm, image: SITE.url + pimg(v.img).split('?')[0], category: t.cat[g.cat], brand: { '@type': 'Brand', name: 'Fine Cup' }, url,
    offers: g.variants.map(x => ({ '@type': 'Offer', ...(x.label ? { name: lab(x.label, t) } : {}), price: x.price, priceCurrency: 'AZN', availability: 'https://schema.org/' + (x.stock ? 'InStock' : 'OutOfStock'), seller: { '@id': SITE.url + '/#org' }, url })) },
  { '@context': 'https://schema.org', '@type': 'BreadcrumbList', itemListElement: [[t.nav.shop, SITE.url + t.base + '/kataloq/'], [t.cat[g.cat], SITE.url + t.base + '/kataloq/?c=' + g.cat], [nm, url]].map(([name, item], i) => ({ '@type': 'ListItem', position: i + 1, name, item })) }];
  page(t, lang, `/m/${g.id}/`, { title: `${nm} — Fine Cup`, desc: pdesc, cls: 'inner', body, js: ['js/shop.js'], meta: { img: pimg(v.img), ld } });
}

/* ───────── Səbət, Haqqımızda, Biznes, 404 ───────── */
function cart(t, lang) {
  const c = t.cart;
  const body = `<section class="cartp"><div class="wrap"><header class="pg-head"><h1>${c.h1}</h1></header><div class="cart-in" id="cart"><div class="cart-l" id="cl"></div>
<form class="cart-f" id="cf" hidden><label>${c.name}<input name="n" autocomplete="name" required></label><label>${c.phone}<input name="p" type="tel" autocomplete="tel" required></label><label>${c.addr}<input name="a" autocomplete="street-address"></label><label>${c.note}<textarea name="m" rows="2"></textarea></label>
<div id="cclub"></div><p class="tot"><span>${c.total}</span><b id="ct"></b></p><button class="btn btn-red" type="submit">${c.send}</button><p class="fine">${c.info}</p></form></div></div></section>`;
  page(t, lang, '/sebet/', { title: `${c.title} — Fine Cup`, cls: 'inner', body, js: ['js/shop.js'], meta: { noindex: true } });
}
const CLUBK = { az: 'Loyallıq kartı', en: 'Loyalty card', ru: 'Карта лояльности' };
function club(t, lang) {
  const body = `<section class="clubp"><div class="wrap"><header class="pg-head"><p class="kick">${CLUBK[lang]}</p><h1 lang="en">Fine Cup Club</h1></header><div id="club" class="club" aria-live="polite"></div></div></section>`;
  page(t, lang, '/klub/', { title: `Fine Cup Club — ${CLUBK[lang]}`, cls: 'inner', body, meta: { noindex: true } });
}
function about(t, lang) {
  const a = t.about, u = x => t.base + x;
  const body = `<section class="abt"><div class="wrap"><header class="pg-head big"><p class="kick">${a.title}</p><h1>${a.h1}</h1></header>
<div class="abt-g"><div class="abt-t"><p class="lead">${a.p1}</p><p>${a.p2}</p><p>${a.p3}</p><ul class="vals">${a.v.map(x => `<li>${x}</li>`).join('')}</ul></div>
<div class="abt-ph"><figure><img src="/media/ph/roaster.webp" alt="${esc(a.cap1)}" width="1100" height="1375"><figcaption>${a.cap1}</figcaption></figure><figure><img src="/media/ph/warehouse-s.webp" alt="${esc(a.cap2)}" loading="lazy" width="560" height="700"><figcaption>${a.cap2}</figcaption></figure><figure><img src="/media/ph/tray-s.webp" alt="${esc(a.cap3)}" loading="lazy" width="560" height="700"><figcaption>${a.cap3}</figcaption></figure></div></div></div></section>
<section class="place"><div class="wrap place-in"><div class="place-ph"><img src="/media/ph/pour.webp" alt="" loading="lazy" width="1100" height="1375"><img src="/media/ph/latte-s.webp" alt="" loading="lazy" width="560" height="700"></div>
<div class="place-t"><h2>${t.place.h2}</h2><p class="lead">${t.place.p}</p><a class="btn btn-ink" href="${SITE.maps}" target="_blank" rel="noopener">${t.place.cta}${arrow}</a><a class="lnk" href="${u('/kataloq/')}">${t.nav.shop}${arrow}</a></div></div></section>`;
  page(t, lang, '/haqqimizda/', { title: `${a.title} — Fine Cup`, cls: 'inner', body });
}
function biznes(t, lang) {
  const b = t.biz;
  const body = `<section class="bizp"><div class="wrap"><header class="pg-head big"><p class="kick">${b.kicker}</p><h1>${b.h2}</h1></header>
<div class="bizp-g"><div class="bizp-t"><p class="lead">${b.p1}</p><p>${b.p2}</p><ul class="pts">${b.pts.map(x => `<li>${x}</li>`).join('')}</ul></div>
<div class="bizp-ph"><img src="/media/ph/cups-blue.webp" alt="" width="1100" height="1369"><img src="/media/ph/sacks-s.webp" alt="" loading="lazy" width="560" height="700"></div></div>
<form class="bform" id="bf" data-hello="${esc(b.waHello)}"><h2>${b.formH}</h2><div class="bf-g"><label>${b.fName}<input name="n" autocomplete="name" required></label><label>${b.fBiz}<input name="b" autocomplete="organization"></label><label>${b.fPhone}<input name="p" type="tel" autocomplete="tel" required></label><label class="w">${b.fMsg}<textarea name="m" rows="3"></textarea></label></div>
<div class="bf-a"><button class="btn btn-red" type="submit">${b.fSend}</button><a class="lnk" href="mailto:${SITE.email}">${b.fMail}: ${SITE.email}</a></div></form></div></section>`;
  page(t, lang, '/biznes/', { title: `${t.nav.biz} — Fine Cup`, cls: 'inner', body, js: ['js/shop.js'] });
}

for (const lang of LANGS) {
  const t = T[lang];
  home(t, lang); shop(t, lang); cart(t, lang); club(t, lang); about(t, lang); biznes(t, lang);
  for (const g of P) product(g, t, lang);
}
{ const t = T.az, c = chrome(t, 'az', '/', 'inner');
  fs.writeFileSync(out + '/404.html', `${head(t, 'az', '/404', t.nf.h1, t.nf.p, { noindex: true })}<body class="inner"><a class="skip" href="#main">${t.skip}</a>${c.header}<main id="main" tabindex="-1"><section class="nf"><div class="wrap"><h1>${t.nf.h1}</h1><p class="lead">${t.nf.p}</p><a class="btn btn-red" href="/">${t.nf.cta}</a></div></section></main>${c.footer}<script>window.FC=${JSON.stringify(c.fc)}</script><script src="/assets/js/core.js?v=${ver}" defer></script></body></html>`); }
const urls = LANGS.flatMap(l => ['/', '/kataloq/', '/haqqimizda/', '/biznes/', ...P.map(g => `/m/${g.id}/`)].map(p => `${SITE.url}${T[l].base}${p}`));
fs.writeFileSync(out + '/sitemap.xml', `<?xml version="1.0" encoding="UTF-8"?><urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">${urls.map(x => `<url><loc>${x}</loc></url>`).join('')}</urlset>`);
fs.writeFileSync(out + '/robots.txt', `User-agent: *\nAllow: /\nSitemap: ${SITE.url}/sitemap.xml\n`);
console.log('hazır:', urls.length + 3, 'səhifə, v=' + ver);
