// node tools/grid.mjs out.jpg cols width files...  (16:10 xanalar)
import sharp from 'sharp';
const [out,cols,w,...files]=process.argv.slice(2);const C=+cols,W=+w;const comps=[];let y=0,rowH=0;
for(let i=0;i<files.length;i++){const b=await sharp(files[i]).resize({width:W-6}).jpeg({quality:80}).toBuffer({resolveWithObject:true});
 if(i%C===0){y+=rowH;rowH=0} rowH=Math.max(rowH,b.info.height+6); comps.push({input:b.data,left:(i%C)*W,top:y});}
await sharp({create:{width:C*W,height:y+rowH,channels:3,background:'#f0f'}}).composite(comps).jpeg({quality:78}).toFile(out);
