// Bir dəfəlik hazırlıq: loqo → SVG, dənə mərhələləri, video. node tools/gen.mjs
import {createRequire} from 'module'; import fs from 'fs';
const sharp=createRequire('/home/kenan/semt_az/')('sharp');
const potrace=createRequire('/home/kenan/finecup-work/')('potrace');
// loqo: qara xətt, şəffaf fon → ağ fonda qara → iz
const lg=await sharp('_src/img/finecup-logo.png').flatten({background:'#fff'}).resize(2000,2000,{kernel:'lanczos3'}).greyscale().png().toBuffer();
fs.writeFileSync('_src/gen/logo-big.png',lg);
await new Promise((ok,no)=>potrace.trace(lg,{threshold:150,turdSize:6,optTolerance:.3},(e,svg)=>{if(e)return no(e);fs.writeFileSync('_src/gen/logo.svg',svg);ok()}));
// dənə mərhələləri
const base=sharp('_src/photos/fc-beans-tray.jpg').extract({left:125,top:520,width:830,height:830});
const st={1:b=>b.tint('#a3ab7c').linear(1.0,62).modulate({saturation:.9}),2:b=>b.tint('#dcb564').linear(1.25,48),3:b=>b.tint('#c07f3e').linear(1.3,22),4:b=>b.modulate({brightness:1.08,saturation:1.05}),5:b=>b.modulate({brightness:.6,saturation:.75})};
for(const k in st) await st[k](base.clone()).webp({quality:72}).toFile(`media/beans-${k}.webp`);
console.log(fs.statSync('_src/gen/logo.svg').size, fs.readdirSync('media'));
