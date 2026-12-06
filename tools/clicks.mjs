// Real klik testləri: node tools/clicks.mjs > _shots.json && tools/shot.sh _shots.json
const B='http://localhost:5820';
// scroll-behavior:auto: alət koordinatı hamar scroll bitməmiş ölçməsin
const pre=(x='')=>`new Promise(function(r){setTimeout(function(){document.documentElement.style.scrollBehavior='auto';${x};r(1)},900)})`;
const stub='window.open=function(u){window.__o=decodeURIComponent(u)}';
const on='(function(){var c=document.querySelector(".cof.on");return c?c.querySelector("h3").textContent+" | "+c.querySelector(".pr").textContent:"-"})()';
const cart='document.getElementById("cc").textContent+" "+localStorage.getItem("fc-cart")';
const T=(name,url,click,after,o={})=>({name,url:B+url,w:1900,h:780,load:1500,js:pre(o.pre),wait:300,click,after,cwait:o.cwait||1200,...(o.m?{w:390,h:844}:{})});
const only=process.argv.slice(2);
console.log(JSON.stringify([
 T('t01','/','.cof-arrow.next',on,{pre:'localStorage.removeItem("fc-cart")'}),
 T('t02','/','.ax-dot:nth-child(9)',on),
 T('t03','/','.cof.on .sz:not(.on)',on),
 T('t04','/','.cof.on .add',cart),
 T('t05','/','.bt:nth-child(3)','document.getElementById("sbn").textContent+" | "+document.getElementById("sbv").textContent'),
 T('t06','/','#sbv [data-add]',cart,{pre:'document.querySelector(".bt:nth-child(3)").click()'}),
 T('t07','/','.hd-nav a:nth-child(2)','location.hash+" y="+Math.round(scrollY)',{cwait:2500}),
 T('t08','/','.lang a:nth-child(2)','location.pathname+" "+document.documentElement.lang+" "+document.querySelector("h1").textContent'),
 T('t09','/kataloq/','#tabs a:nth-child(3)','location.search+" visible="+[].filter.call(document.querySelectorAll(".pc"),function(e){return e.offsetParent}).length'),
 T('t10','/m/kenya-ab-faq/','#psz .sz:not(.on)','document.getElementById("ppr").textContent'),
 T('t11','/m/kenya-ab-faq/','#padd',cart),
 T('t12','/sebet/','.ci-q button[data-d="1"]','document.getElementById("ct").textContent+" "+document.querySelectorAll(".ci").length'),
 T('t13','/sebet/','#cf button[type=submit]','String(window.__o)',{pre:stub+';var f=document.getElementById("cf");f.n.value="Test";f.p.value="0500000000"'}),
 T('t14','/sebet/','.ci .rm','document.querySelectorAll(".ci").length+" "+'+cart),
 T('t15','/biznes/','#bf button[type=submit]','String(window.__o)',{pre:stub+';[].forEach.call(document.querySelectorAll("#bf input,#bf textarea"),function(i){i.value="test"})'}),
 T('t16','/','#burger','document.getElementById("mnav").className+" "+getComputedStyle(document.getElementById("mnav")).visibility',{m:1}),
 T('t17','/','.cof-arrow.next',on,{m:1}),
 T('t18','/','.cof.on .add',cart,{m:1}),
 T('t19','/','.bt:nth-child(2)','document.getElementById("sbn").textContent',{m:1}),
 T('t20','/','#burger','(document.dispatchEvent(new KeyboardEvent("keydown",{key:"Escape"})),"hidden="+document.getElementById("mnav").hidden+" focus="+document.activeElement.id)',{m:1}),
 T('t21','/m/kenya-ab-faq/','#psz .sz:not(.on)','document.getElementById("pimg").getAttribute("src")+" | "+document.getElementById("pimg").alt'),
 T('t22','/sebet/','.ci-q button[data-d="1"]','document.querySelector(".ci-q button").getAttribute("aria-label")+" | "+document.querySelectorAll("script[type=\'application/ld+json\']").length'),
].filter(t=>!only.length||only.includes(t.name))));
