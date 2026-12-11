// v86: an animal outside in bad weather gets sick about half the time; good weather never
const {chromium}=require('playwright');
(async()=>{const b=await chromium.launch({args:['--use-angle=swiftshader','--enable-unsafe-swiftshader']});
const p=await b.newPage({viewport:{width:896,height:414}});const errs=[];p.on('pageerror',e=>errs.push(e.message));
await p.goto('file://'+process.argv[2]);await p.waitForFunction(()=>window._farm,null,{timeout:120000});await p.waitForTimeout(1000);
let bad=0;const ok=(c,m)=>{if(!c)bad++;console.log(c?'PASS':'FAIL',m)};
const night=wx=>p.evaluate(wx=>{const S=_farm.S;__close();S.season=0;S.day=5;S.in='house';S.an=[];for(let i=0;i<40;i++)S.an.push({t:'cow',f:0,r:0,d:0,h:100,out:1});
 let n=0;for(let k=0;k<5;k++){S.an.forEach(a=>{a.s=0;a.out=1});S.wx=wx;S.fc='sun';__T.sleep(false);__close();n+=S.an.filter(a=>a.s).length}return n},wx);
const rain=await night('rain'),sand=await night('sand'),sun=await night('sun'),cloud=await night('cloud');
ok(rain>60&&rain<140,'rain: '+rain+' of 200 got sick (about half)');
ok(sand>60&&sand<140,'sandstorm: '+sand+' of 200 got sick (about half)');
ok(sun==0&&cloud==0,'sun and cloud: nobody sick ('+sun+','+cloud+')');
await p.evaluate(()=>{__close();__T.keeper('poultry')});await p.waitForTimeout(200);await p.evaluate(()=>document.querySelector('#box [data-x=coop]').click());await p.waitForTimeout(200);
const t=await p.evaluate(()=>document.getElementById('box').innerText);
ok(/(can get sick|ممكن تمرض)/.test(t),'medicine text says can');
console.log('errors',errs);console.log(bad||errs.length?'FAILS':'ALL PASS');await b.close()})();
