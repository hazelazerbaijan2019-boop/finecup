// Fine Cup Club real toxunuş testləri (wrangler dev 5821, lokal D1): node tools/club-test.mjs > _shots.json && tools/shot.sh _shots.json
const B = 'http://127.0.0.1:5821';
const pre = (x = '') => `new Promise(function(r){setTimeout(function(){document.documentElement.style.scrollBehavior='auto';${x};r(1)},1200)})`;
const fill = (n, t) => `var f=document.querySelector('.club-f');f.n.value=${JSON.stringify(n)};f.t.value=${JSON.stringify(t)}`;
const T = (name, url, click, after, p = '') => ({ name, url: B + url, w: 390, h: 844, load: 1800, js: pre(p), wait: 300, click, after, cwait: 1800 });
console.log(JSON.stringify([
  T('c1', '/klub/', '.club-f .btn', 'localStorage.getItem("fc_club_id")+" | "+document.querySelector(".cc-n").textContent+" | "+document.getElementById("clb").textContent', 'localStorage.removeItem("fc_club_id");location.hash="";' + fill('test', '050 123 45 67')),
  T('c2', '/klub/', '.club-qr', '!!document.querySelector(".club-big svg")'),
  T('c3', '/sebet/', '.cart-f .btn', 'window.__o.split(String.fromCharCode(10)).slice(-1)[0]', 'localStorage.setItem("fc-cart",JSON.stringify([{k:1,id:"x",n:"Italian Blend",l:"500 q",p:24,i:"x",q:1}]));document.dispatchEvent(new Event("fc-cart"));window.open=function(u){window.__o=decodeURIComponent(u)};var f=document.getElementById("cf");f.n.value="A";f.p.value="1"'),
  T('c4', '/ru/klub/', '.club-out', 'localStorage.getItem("fc_club_id")+" | "+!!document.querySelector(".club-f")'),
  T('c5', '/klub/', '.club-f .btn', 'document.querySelector(".club-f .err").textContent', fill('Başqa', '501234567')),
  T('c6', '/klub/', '.club-f .btn', 'document.querySelector(".club-f .err").textContent', fill('A', '12')),
]));
