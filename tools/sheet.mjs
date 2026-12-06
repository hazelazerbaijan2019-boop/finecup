import {createRequire} from 'module';const sharp=createRequire('/home/kenan/semt_az/')('sharp');
const [out,cols,cell,...files]=process.argv.slice(2);const C=+cols,S=+cell;
const rows=Math.ceil(files.length/C);const comp=[];
for(let i=0;i<files.length;i++){try{const b=await sharp(files[i]).resize(S-8,S-8,{fit:'inside'}).flatten({background:'#fff'}).jpeg().toBuffer();comp.push({input:b,left:(i%C)*S+4,top:Math.floor(i/C)*S+4});}catch(e){console.log('err',files[i],e.message)}}
await sharp({create:{width:C*S,height:rows*S,channels:3,background:'#ddd'}}).composite(comp).jpeg({quality:78}).toFile(out);
