// Offline copy (sw.js): a new version deletes this game's old caches only, never another site's cache on the same address
// Serves the repo root on localhost itself (a service worker cannot run from file://); the test-copy argument is ignored.
const {chromium}=require('playwright'),http=require('http'),fs=require('fs'),path=require('path');
const root=path.join(__dirname,'..','..'),T={'.html':'text/html','.js':'text/javascript','.webmanifest':'application/manifest+json','.png':'image/png'};
const C=fs.readFileSync(path.join(root,'sw.js'),'utf8').match(/const C='([^']+)'/)[1];
const srv=http.createServer((q,r)=>{let u=decodeURIComponent(q.url.split('?')[0]);if(u.endsWith('/'))u+='index.html';const f=path.join(root,u);
 if(!f.startsWith(root)||!fs.existsSync(f)||fs.statSync(f).isDirectory()){r.writeHead(404);return r.end()}
 r.writeHead(200,{'content-type':T[path.extname(f)]||'application/octet-stream'});fs.createReadStream(f).pipe(r)});
srv.listen(0,'127.0.0.1',async()=>{const base='http://127.0.0.1:'+srv.address().port;
 const b=await chromium.launch({args:['--use-angle=swiftshader','--enable-unsafe-swiftshader']});
 const p=await b.newPage({viewport:{width:896,height:414}});const errs=[];p.on('pageerror',e=>errs.push(e.message));
 let bad=0;const ok=(c,m)=>{if(!c)bad++;console.log(c?'PASS':'FAIL',m)};
 await p.goto(base+'/manifest.webmanifest');
 await p.evaluate(async()=>{for(const n of['other-site','oasis-farm-v1'])await (await caches.open(n)).put('/x',new Response('x'))});
 await p.goto(base+'/');await p.waitForFunction(()=>window._farm,null,{timeout:120000});
 let k=[];for(let i=0;i<60;i++){k=await p.evaluate(()=>caches.keys());if(k.includes(C)&&!k.includes('oasis-farm-v1'))break;await p.waitForTimeout(500)}
 ok(k.includes(C),'this version is saved for offline: '+C);
 ok(!k.includes('oasis-farm-v1'),"the game's old copy is deleted");
 ok(k.includes('other-site'),"another site's cache is kept ("+k.join(', ')+')');
 console.log('errors',errs);console.log(bad||errs.length?'FAILS':'ALL PASS');await b.close();srv.close()});
