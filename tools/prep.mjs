// Xam WooCommerce datası (_src/raw/prod-az-*.json) → src/data/products.json.  node tools/prep.mjs
import fs from 'fs';
const raw=[1,2].flatMap(n=>JSON.parse(fs.readFileSync(`_src/raw/prod-az-${n}.json`,'utf8')));
const dec=s=>s.replace(/&amp;/g,'&').replace(/&#8217;/g,'’').replace(/\s+/g,' ').trim();
const slug=s=>s.toLowerCase().replace(/ə/g,'e').replace(/[^a-z0-9]+/g,'-').replace(/^-|-$/g,'');
const img=p=>decodeURIComponent(p.images[0].src.split('/').pop()).replace(/\.(webp|jpe?g|png)$/i,'').replace(/\.jpg$/,'');
// Dad profilləri: məhsul səhifələrindəki şəkillərdən oxunub (2026-12-05). [notlar, qovurma, turşluq, sərtlik, şirinlik, bədən]
const PROF={
 'Santa Monica':[['orange','chocolate','almond'],'md',2,3,2,4],
 'Latina Blend':[['walnut','almond','chocolate'],'md',2,4,1,4],
 'Italian Blend':[['roastedhazelnut','darkchocolate'],'d',0,5,1,5],
 'Costa Rica La Pastore':[['berries','flowers','lemon'],'md',3,3,5,4],
 'Berry Blend':[['cherry','citrus','chocolate'],'md',4,2,3,4],
 'El Clasico':[['almond','honey','pear'],'md',2,3,3,4],
 'Pura Vida':[['hazelnut','almond','chocolate'],'md',1,4,1,4],
 'Guatemala El Jaguar':[['caramel','orange','stonefruit'],'md',3,2,4,4],
 'Colombia Supremo':[['redapple','peach','jasmine'],'md',5,2,4,4],
 'Mexico SHG':[['canesugar','hazelnut','grapefruit'],'md',4,3,4,4],
 'Peru MCM G1':[['mandarin','redapple','milkchocolate'],'md',2,3,3,4],
 'Brazil Santos':[['caramel','hazelnut','chocolate'],'md',1,3,3,4],
 'Honduras Marcala':[['chocolate','orange','hazelnut'],'md',2,3,4,4],
 'Ethiopia Yergacheffe':[['bergamot','canesugar','lemongrass'],'md',3,3,4,4],
 'Kenya AB FAQ':[['lime','lemon','blackcurrant'],'md',5,2,4,4],
};
const ORIGIN=['Costa Rica','Kenya','Peru','Guatemala','Brazil','Honduras','Mexico','Colombia','Ethiopia','India'];
const EQ=[[/moka|brikka|coffee pot/i,'moka'],[/iris|bianca|maia/i,'machine'],[/grinder/i,'grinder'],[/set /i,'cups'],[/filter/i,'filter'],[/press|brewer|frother/i,'brew']];
const groups=new Map();
const add=(id,g,v)=>{ if(!groups.has(id)) groups.set(id,{id,...g,variants:[]}); const G=groups.get(id); if(!G.variants.some(x=>x.label===v.label)) G.variants.push(v); };
for(const p of raw){
  const name=dec(p.name), cat=p.categories[0].slug, price=+p.prices.price/100, v={wid:p.id,price,stock:p.is_in_stock,img:img(p)};
  let m;
  if(cat==='qehve' && (m=name.match(/^(.+?)\s+(\d+)\s*gr$/i))){
    const base=m[1].trim(), pr=PROF[base], o=ORIGIN.find(c=>base.startsWith(c));
    add(slug(base),{cat:'qehve',name:base,kind:/blend/i.test(base)?'blend':/decaf/i.test(base)?'decaf':o?'origin':'',origin:o||'',
      profile:pr?{notes:pr[0],roast:pr[1],acid:pr[2],bitter:pr[3],sweet:pr[4],body:pr[5]}:null},{...v,label:(+m[2]>=1000?'1kg':m[2]+'g'),g:+m[2]});
  } else if(cat==='sirop' && (m=name.match(/^Syrup\s+(.+?)\s+(0[.,]\d+)\s*Lt$/i))){
    const base=m[1].replace(/\b\w/g,c=>c.toUpperCase()).trim(), l=m[2].replace(',','.');
    add('sirop-'+slug(base),{cat:'sirop',sub:'syrup',name:base,sugarfree:/sugar free/i.test(base)},{...v,label:l==='0.25'?'250ml':'700ml',g:+l*1000});
  } else if(cat==='sirop' && (m=name.match(/^Pure\s+(.+?)\s+1\s*Lt$/i))){
    add('pure-'+slug(m[1]),{cat:'sirop',sub:'pure',name:'Pure '+m[1].replace(/\b\w/g,c=>c.toUpperCase()).trim()},{...v,label:'1l',g:1000});
  } else {
    const sub=cat==='avadanliq'?(EQ.find(e=>e[0].test(name))||[,'other'])[1]:cat==='sirop'?'topping':'';
    const clean=name.replace(/\s+\d+\s*gr$/i,'').replace(/\s+\d+ pcs$/i,'').replace(/Poweder/,'Powder').replace(/\s+500 Lt$/,'').replace(/\s+1 Lt$/,'').trim();
    const size=name.match(/(\d+)\s*(gr|pcs)\b/i);
    add(slug(clean),{cat:{'isti-sokolad':'sokolad','kimyevi-maddeler':'kimyevi'}[cat]||cat,sub,name:clean},
      {...v,label:size?(size[2].toLowerCase()==='gr'?(+size[1]>=1000?'1kg':size[1]+'g'):size[1]+'pcs'):/500 Lt$/.test(name)?'500ml':/1 Lt$/.test(name)?'1l':'',g:0});
  }
}
const out=[...groups.values()];
for(const g of out){ g.variants.sort((a,b)=>a.g-b.g||a.price-b.price); g.variants.forEach(v=>delete v.g); g.stock=g.variants.some(v=>v.stock); g.from=Math.min(...g.variants.map(v=>v.price)); g.img=(g.variants[Math.min(1,g.variants.length-1)]||g.variants[0]).img; }
// qəhvə: turşluğa görə (şokoladlıdan meyvəliyə), profilsizlər sonda
const order=['qehve','sirop','kapsula','avadanliq','sokolad','kimyevi'];
out.sort((a,b)=>order.indexOf(a.cat)-order.indexOf(b.cat)|| (a.cat==='qehve'?((a.profile?a.profile.acid*10-a.profile.sweet:99)-(b.profile?b.profile.acid*10-b.profile.sweet:99)):0) || (a.sub||'').localeCompare(b.sub||'') || a.name.localeCompare(b.name));
fs.writeFileSync('src/data/products.json',JSON.stringify(out,null,1));
const c={};out.forEach(g=>c[g.cat+(g.sub?'/'+g.sub:'')]=(c[g.cat+(g.sub?'/'+g.sub:'')]||0)+1);
console.log(out.length,'qrup;',raw.length,'xam; variant cəmi',out.reduce((s,g)=>s+g.variants.length,0),c);
console.log(out.filter(g=>g.cat==='qehve').map(g=>g.name+':'+g.variants.map(v=>v.label+'='+v.price).join(',')).join(' | '));
console.log(out.filter(g=>g.cat!=='qehve'&&g.sub!=='syrup').map(g=>g.id+' ['+g.sub+'] '+g.name+' '+g.variants.map(v=>v.label+'='+v.price+(v.stock?'':'x')).join(',')).join('\n'));
