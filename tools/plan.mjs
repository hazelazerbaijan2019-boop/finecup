// node tools/plan.mjs 'ad|url|w|h|scroll(selector və ya y)|gözləmə ms|əlavə js' ... > _shots.json
const items=process.argv.slice(2).map(a=>{const [name,url,w=1440,h=900,sc='',wait=1500,extra='']=a.split('|');
 const scroll=sc?(isNaN(sc)?`var e=document.querySelector(${JSON.stringify(sc)});if(e)window.scrollTo(0,e.getBoundingClientRect().top+scrollY+(${JSON.stringify(url)}.includes('off=')?+${JSON.stringify(url)}.split('off=')[1]:0));`:`window.scrollTo(0,${sc});`):'';
 const js=`new Promise(function(res){var go=function(){setTimeout(function(){${scroll}${extra};setTimeout(function(){res({y:Math.round(scrollY),iw:innerWidth,sw:document.documentElement.scrollWidth-innerWidth,H:document.documentElement.scrollHeight,errs:window.__errs})},${wait})},500)};document.readyState==='complete'?go():addEventListener('load',go)})`;
 return {name,url:'http://localhost:5820'+url,w:+w,h:+h,load:1500,js,wait:300}});
console.log(JSON.stringify(items));
