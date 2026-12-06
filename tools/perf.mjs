// Scroll zamanı donma ölçüsü: node tools/perf.mjs > _shots.json && tools/shot.sh _shots.json
const js=`new Promise(function(res){var lt=[];try{new PerformanceObserver(function(l){l.getEntries().forEach(function(e){lt.push(Math.round(e.duration))})}).observe({type:'longtask',buffered:true})}catch(e){}
var go=function(){setTimeout(function(){document.documentElement.style.scrollBehavior='auto';var H=document.documentElement.scrollHeight-innerHeight,t0=performance.now(),last=t0,fr=[],D=9000;
(function step(now){fr.push(now-last);last=now;var p=Math.min(1,(now-t0)/D);if(window.FC&&FC.lenis)FC.lenis.scrollTo(H*p,{immediate:true});else scrollTo(0,H*p);if(p<1)requestAnimationFrame(step);else{fr.sort(function(a,b){return a-b});
res({frames:fr.length,p50:Math.round(fr[fr.length>>1]),p95:Math.round(fr[Math.floor(fr.length*.95)]),max:Math.round(fr[fr.length-1]),over50:fr.filter(function(x){return x>50}).length,longtasks:lt.length,ltmax:Math.max.apply(null,lt.concat(0)),load:Math.round(performance.timing.loadEventEnd-performance.timing.navigationStart),errs:window.__errs})}})(performance.now())},1200)};document.readyState==='complete'?go():addEventListener('load',go)})`;
const I=(name,w,h,cpu)=>({name,url:'http://localhost:5820/',w,h,load:1500,js,wait:300,cpu});
console.log(JSON.stringify([I('p1',1900,780,1),I('p4',1900,780,4),I('pm4',390,844,4)]));
