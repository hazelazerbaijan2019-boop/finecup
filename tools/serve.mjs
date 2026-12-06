// Sadə statik server: node tools/serve.mjs [port]
import http from 'http'; import fs from 'fs'; import path from 'path';
const root=path.resolve('site'), port=+process.argv[2]||5820;
const T={'.html':'text/html; charset=utf-8','.css':'text/css','.js':'text/javascript','.mjs':'text/javascript','.json':'application/json','.webp':'image/webp','.svg':'image/svg+xml','.png':'image/png','.jpg':'image/jpeg','.woff2':'font/woff2','.ico':'image/x-icon','.xml':'application/xml','.txt':'text/plain','.webmanifest':'application/manifest+json','.mp4':'video/mp4'};
http.createServer((q,s)=>{let p=decodeURIComponent(q.url.split('?')[0]);let f=path.join(root,p);if(!f.startsWith(root)){s.writeHead(403);return s.end();}
 if(fs.existsSync(f)&&fs.statSync(f).isDirectory())f=path.join(f,'index.html');
 if(!fs.existsSync(f)){s.writeHead(404,{'content-type':'text/html'});return s.end(fs.existsSync(root+'/404.html')?fs.readFileSync(root+'/404.html'):'404');}
 s.writeHead(200,{'content-type':T[path.extname(f)]||'application/octet-stream','cache-control':/\/(media|fonts|v)\//.test(p)?'max-age=3600':'no-store'});fs.createReadStream(f).pipe(s);
}).listen(port,'0.0.0.0',()=>console.log('http://localhost:'+port));
