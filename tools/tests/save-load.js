// Save file safety (audit S1, H1): node tools/checks/save-load.js /abs/path/test-en.html
const {chromium}=require('playwright');
(async()=>{const b=await chromium.launch({args:['--use-angle=swiftshader','--enable-unsafe-swiftshader']});
const p=await b.newPage({viewport:{width:896,height:414}});const errs=[];p.on('pageerror',e=>errs.push(e.message));
let bad=0;const ok=(c,m)=>{if(!c)bad++;console.log(c?'PASS':'FAIL',m)};
const ready=()=>p.waitForFunction(()=>window._farm,null,{timeout:120000}).then(()=>p.waitForTimeout(600));
await p.goto('file://'+process.argv[2]);await ready();
// a played farm with a name full of special characters
await p.evaluate(()=>{__close();const S=_farm.S;S.nm=`Sa'ad <3 & "co"`;S.money=12345;S.day=9;S.bag={tom:3,eggs:2,d_sal:1};S.an=[{t:'cow',f:0,r:0,d:0,h:120},{t:'chick',f:0,r:0,d:0,h:60}];
 for(const k in S.fr)S.fr[k].p=40;S.wed='store';S.wd=S.dn;S.kid={n:'Ahmed',b:S.dn};_farm.hud()});
const good=await p.evaluate(()=>__T.saveTxt());
// 1) a real save loads back
await Promise.all([p.waitForNavigation(),p.evaluate(t=>__T.loadTxt(t),good)]);await ready();
const back=await p.evaluate(()=>{const S=_farm.S;return [S.nm,S.money,S.day,S.an.length,S.bag.tom,S.kid&&S.kid.n].join('|')});
ok(back==`Sa'ad <3 & "co"|12345|9|2|3|Ahmed`,'a real save loads back: '+back);
// the name shows as text, not as HTML
await p.evaluate(()=>{__close();__T.sleep(false)});await p.waitForTimeout(800);
const h2=await p.evaluate(()=>{const h=document.querySelector('#box h2');return [h.textContent,h.children.length]});
ok(h2[0].includes(`Sa'ad <3 & "co"`)&&h2[1]==0,'name with special characters shows as plain text: '+h2[0]);
// 2) a crafted save is refused and changes nothing
const crafted=(()=>{const o=JSON.parse(good);o.money='<img src=x onerror=window.__pwn=1>';return JSON.stringify(o)})();
await p.evaluate(t=>{__close();__T.loadTxt(t)},crafted);await p.waitForTimeout(400);
const t2=await p.evaluate(()=>document.getElementById('box').innerText);
ok(/isn't an Oasis Farm save|مو ملف حفظ/.test(t2)&&await p.evaluate(()=>JSON.parse(localStorage.getItem('oasis-farm-3d')).money)==12345,'crafted save refused, farm unchanged');
await p.evaluate(()=>{__close();__T.shop()});await p.waitForTimeout(300);
ok(!(await p.evaluate(()=>window.__pwn)),'no script ran');
await p.evaluate(t=>{__close();const o=JSON.parse(t);o.nm={a:1};__T.loadTxt(JSON.stringify(o))},good);await p.waitForTimeout(1500);
ok(await p.evaluate(()=>typeof JSON.parse(localStorage.getItem('oasis-farm-3d')).nm=='string'),'a save whose name is not text is refused');
// 3) a save that passes the check but cannot start: a message and the farm from before comes back (audit H1)
const before=await p.evaluate(()=>localStorage.getItem('oasis-farm-3d'));
const broken=(()=>{const o=JSON.parse(good);o.in='zzz';return JSON.stringify(o)})();
await Promise.all([p.waitForNavigation(),p.evaluate(t=>{__close();__T.loadTxt(t)},broken)]);
await p.waitForSelector('#fail',{timeout:60000});
ok(await p.evaluate(()=>!document.getElementById('dlg').hidden&&!!document.getElementById('restore')),'broken save: "could not start" message with a restore button');
ok(await p.evaluate(b=>localStorage.getItem('oasis-farm-3d-bak')==b,before),'the farm from before was kept');
errs.length=0; // the broken save's start error is expected
await Promise.all([p.waitForNavigation(),p.click('#restore')]);await ready();
const was=JSON.parse(before);ok(await p.evaluate(w=>_farm.S.money==w.money&&_farm.S.day==w.day&&_farm.S.in!='zzz'&&!localStorage.getItem('oasis-farm-3d-bak'),was),'restore brings the farm back: $'+await p.evaluate(()=>_farm.S.money)+', day '+await p.evaluate(()=>_farm.S.day));
console.log('errors',errs);console.log(bad||errs.length?'FAILS':'ALL PASS');await b.close()})();
