// Şəkillər: _src → media/.  node tools/assets.mjs  (bir dəfə; yeni məhsul şəkli gələndə təkrar)
import {createRequire} from 'module'; import fs from 'fs';
const sharp=createRequire('/home/kenan/semt_az/')('sharp');
fs.mkdirSync('media/p',{recursive:true}); fs.mkdirSync('media/ph',{recursive:true});
const prods=JSON.parse(fs.readFileSync('src/data/products.json','utf8'));
const files=fs.readdirSync('_src/img'); const find=n=>files.find(f=>f.replace(/\.(webp|jpe?g|png)$/i,'').replace(/\.jpg$/,'')===n);
// Fonu şəffaf et: kənardan başlayıb fona oxşar pikselləri «daşqınla» sil (ağ və ya açıq studiya fonu).
// Məhsulun içindəki ağ hissələrə dəymir, yumşaq kölgə qalır (CSS multiply onu fonla qarışdırır).
async function key(file){
  const S=640, m=await sharp(file).flatten({background:'#fff'}).raw().toBuffer({resolveWithObject:true});
  const c0=[m.data[0],m.data[1],m.data[2]], bgc={r:c0[0],g:c0[1],b:c0[2]};
  const {data,info}=await sharp(file).flatten({background:bgc}).trim({background:bgc,threshold:14}).resize(S,S,{fit:'contain',background:bgc}).removeAlpha().raw().toBuffer({resolveWithObject:true});
  const N=S*S, ch=info.channels, al=new Uint8Array(N).fill(255), st=new Int32Array(N); let sp=0;
  const near=(i,j)=>Math.max(Math.abs(data[i*ch]-data[j*ch]),Math.abs(data[i*ch+1]-data[j*ch+1]),Math.abs(data[i*ch+2]-data[j*ch+2]));
  const bgd=i=>Math.max(Math.abs(data[i*ch]-c0[0]),Math.abs(data[i*ch+1]-c0[1]),Math.abs(data[i*ch+2]-c0[2]));
  const push=i=>{ if(al[i]===255 && bgd(i)<=38){ al[i]=0; st[sp++]=i; } };
  for(let x=0;x<S;x++){ push(x); push(N-S+x); } for(let y=0;y<S;y++){ push(y*S); push(y*S+S-1); }
  while(sp){ const i=st[--sp], x=i%S; for(const j of [i-S,i+S,x>0?i-1:-1,x<S-1?i+1:-1]) if(j>=0&&j<N&&al[j]===255&&near(i,j)<=6&&bgd(j)<=38){ al[j]=0; st[sp++]=j; } }
  const a=await sharp(Buffer.from(al),{raw:{width:S,height:S,channels:1}}).blur(.8).toColourspace('b-w').extractChannel(0).raw().toBuffer();
  return sharp(data,{raw:{width:S,height:S,channels:ch}}).joinChannel(a,{raw:{width:S,height:S,channels:1}}).png().toBuffer();
}
const colors={}; let n=0;
for(const g of prods) for(const v of g.variants){
  const f=find(v.img); if(!f){console.log('YOX',v.img);continue}
  const out=`media/p/${v.img}.webp`;
  if(!fs.existsSync(out)){ await sharp(await key('_src/img/'+f)).webp({quality:82,alphaQuality:85}).toFile(out); n++; }
  if(g.cat==='sirop' && !colors[v.img]){
    // etiketin rəngi: doymuş, ağ olmayan piksellərin ortası
    const {data,info}=await sharp(out).flatten({background:'#fff'}).resize(64,64).raw().toBuffer({resolveWithObject:true});
    let r=0,gg=0,b=0,c=0; for(let i=0;i<data.length;i+=info.channels){const R=data[i],G=data[i+1],B=data[i+2],mx=Math.max(R,G,B),mn=Math.min(R,G,B); if(mx<245 && mx-mn>50 && mx>70){const w=(mx-mn);r+=R*w;gg+=G*w;b+=B*w;c+=w}}
    if(c){r/=c;gg/=c;b/=c; const mx=Math.max(r,gg,b),mn=Math.min(r,gg,b),d=mx-mn; let h=d?(mx===r?((gg-b)/d)%6:mx===gg?(b-r)/d+2:(r-gg)/d+4)*60:0; if(h<0)h+=360; colors[v.img]={h:Math.round(h),s:Math.round(d/mx*100),rgb:[r,gg,b].map(Math.round)};}
  }
}
fs.writeFileSync('src/data/colors.json',JSON.stringify(colors));
// paketlər (şəffaf)
for(const [src,out] of [['_src/cut/200-gr-fine-cup-png.png','bag-200'],['_src/cut/500-gr-fine-cup-png.png','bag-500'],['_src/cut/1-kg.png','bag-1000']])
  await sharp(src).trim().resize({height:900}).webp({quality:86,alphaQuality:90}).toFile(`media/${out}.webp`);
// kataloq/səbət üçün paket şəkilləri: rembg kəsimi (ağ paket ağ fonda daşqınla kəsilmir)
for(const [src,out] of [['_src/cut/200-gr-fine-cup-png.png','200-gr-fine-cup-png'],['_src/cut/500-gr-fine-cup-png.png','500-gr-fine-cup-png'],['_src/cut/1-kg.png','1-kg-fine-cup-png']])
  await sharp(src).trim().resize(640,640,{fit:'contain',background:{r:0,g:0,b:0,alpha:0}}).webp({quality:86,alphaQuality:90}).toFile(`media/p/${out}.webp`);
// fotolar
const PH={'cups-blue':'photos/fc-cups-blue.jpg','cup-hand':'photos/fc-cup-hand.jpg','sacks':'photos/fc-sacks.jpg','warehouse':'photos/fc-warehouse.jpg','roaster':'photos/fc-roaster-machine.jpg','panel':'photos/fc-roaster-panel.jpg','pour':'photos/fc-pour.jpg','open-bag':'photos/fc-open-bag.jpg','cups-branded':'photos/fc-cups-branded.jpg','latte':'photos/fc-latte-dark.jpg','tray':'photos/fc-beans-tray.jpg','bag-latina':'photos/fc-bag-latina.jpg','bags-green':'photos/fc-bags-green.jpg','cups-outdoor':'photos/fc-cups-outdoor.jpg','syrup-hazelnut':'photos/fc-hazelnut-syrup.jpg','syrup-macadamia':'photos/fc-macadamia-syrup.jpg','latte-cookie':'photos/fc-latte-cookie.jpg','bag-white':'photos/fc-bag-white.jpg'};
for(const k in PH){ await sharp('_src/'+PH[k]).resize({width:1100,withoutEnlargement:true}).webp({quality:76}).toFile(`media/ph/${k}.webp`); await sharp('_src/'+PH[k]).resize({width:560}).webp({quality:72}).toFile(`media/ph/${k}-s.webp`); }
await sharp('_src/gen/poster.png').webp({quality:70}).toFile('media/hero-poster.webp');
console.log('məhsul şəkli',n,'rəng',Object.keys(colors).length, fs.readdirSync('media/p').length);
