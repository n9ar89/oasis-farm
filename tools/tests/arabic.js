// Arabic crawl: opens every dialog and button in Arabic, fails on English text left or page errors
const {chromium}=require('playwright');
(async()=>{const b=await chromium.launch({args:['--use-angle=swiftshader','--enable-unsafe-swiftshader']});
const p=await b.newPage({viewport:{width:896,height:414}});const errs=[];p.on('pageerror',e=>errs.push(e.message));
await p.goto('file://'+process.argv[2]);await p.waitForFunction(()=>window._farm,null,{timeout:120000});await p.waitForTimeout(1500);
await p.evaluate(()=>{window.__toasts=[];new MutationObserver(()=>__toasts.push(document.getElementById('toast').textContent)).observe(document.getElementById('toast'),{childList:true,characterData:true,subtree:true});
 const S=_farm.S;S.money=99999;S.up.house=2;S.kit={pot:1,pan:1,knife:1,ring:1,rod:2,brush:1,trap:1};S.bag={tom:3,cuc:2,eggs:2,milk:2,d_sal:1,fishM:1,dates:4};S.box={tom:2};S.chest={cuc:1};
for(const k in S.fr)S.fr[k].p=80;S.wed='store';S.wd=S.dn-100;S.kid={b:S.dn-40};S.q=5;S.inc={d:2};S.bld=null;});
const txt=new Map();const grab=async tag=>{const t=await p.evaluate(()=>document.getElementById('dlg').hidden?'':document.getElementById('box').innerText);if(t)txt.set(tag,t)};
const openers={menu:"document.getElementById('menuBtn').click()",bag:"document.getElementById('bagBtn').click()",quests:"__close();_farm.checkQ&&0;document.getElementById('quest').click()",shop:'__T.shop()',kitchen:'__T.kitchen()',h0:'__T.heartsLog()',h1:'__T.heartsLog(1)',falaj:'__T.falaj()',thursday:'const d=_farm.S.dn;_farm.S.dn=4;__T.shop();_farm.S.dn=d'};
for(const k of ['store','poultry','ranch','build','beach','g:store','g:poultry','g:ranch','g:build'])openers['kp '+k]=`__T.keeper('${k}')`;
const skip=new Set(['close','reset','sleep','begin','exp','imp','code','paste','doload','copy','propose','out','in']);
for(const[tag,js] of Object.entries(openers)){
 await p.evaluate(js=>{__close();eval(js)},js);await p.waitForTimeout(150);await grab(tag);
 const xs=await p.evaluate(()=>[...document.querySelectorAll('#box button')].map(b=>Object.entries(b.dataset).map(([k,v])=>k+'='+v)[0]).filter(Boolean));
 for(const x of xs){const[k,v]=x.split('=');if(k=='x'&&skip.has(v))continue;if(['buy','an','fod','ring','bld','upg','kit','brush','med','trap','sd','ch','tool','eat','gift','cook','ship','lang','ev'].includes(k)&&0)continue;
  await p.evaluate(js=>{__close();eval(js)},js);await p.waitForTimeout(80);
  await p.evaluate(([k,v])=>{const b=[...document.querySelectorAll('#box button')].find(b=>b.dataset[k]==v);if(b&&k!='lang'){b.disabled=false;b.click()}},[k,v]);await p.waitForTimeout(150);await grab(tag+' > '+x)}}
// morning, weather TV, bed, pasture signs
await p.evaluate(()=>{__close();__T.sleep(false)});await p.waitForTimeout(2500);await grab('morning');
const toasts=await p.evaluate(()=>__toasts);
const ok=/^(A|B|X|Y|RT|LT|RB|LB|English|WASD|Shift|Space|Start|E|Q|Select|D-pad)$/;
const left=[];for(const[tag,t] of txt){const w=(t.match(/[A-Za-z][A-Za-z'-]{2,}(?: [A-Za-z][A-Za-z'-]+)*/g)||[]).filter(x=>!ok.test(x));if(w.length)left.push(tag+': '+[...new Set(w)].join(' | '))}
for(const t of new Set(toasts)){const w=(t.match(/[A-Za-z]{3,}/g)||[]).filter(x=>!ok.test(x));if(w.length)left.push('toast: '+t)}
console.log('dialogs',txt.size,'toasts',new Set(toasts).size);console.log(left.join('\n')||'no English left');console.log('errors',errs);console.log(left.length||errs.length?'FAILS':'ALL PASS');await b.close()})();
