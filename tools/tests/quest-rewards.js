// v83: quests 2 and 7 pay money, tools stay the same
const {chromium}=require('playwright');
(async()=>{const b=await chromium.launch({args:['--use-angle=swiftshader','--enable-unsafe-swiftshader']});
const p=await b.newPage({viewport:{width:896,height:414}});const errs=[];p.on('pageerror',e=>errs.push(e.message));
await p.goto('file://'+process.argv[2]);await p.waitForFunction(()=>window._farm,null,{timeout:120000});await p.waitForTimeout(1000);
const r=await p.evaluate(()=>{const S=_farm.S,o=[];__close();
 for(const[q,k,n]of[[1,'watered',100],[6,'harvested',300]]){S.q=q;S.st[k]=n;const m=S.money,cl=S.up.cl,hl=S.up.hl;_farm.checkQ();
  o.push([q+1,S.q==q+1,S.money-m,S.up.cl==cl&&S.up.hl==hl,document.getElementById('box').innerText.match(/\$[\d,]+/)?.[0]]);__close()}
 return o});
const want={2:1000,7:3000};let bad=0;
for(const[q,adv,dm,same,txt]of r){const g=adv&&dm==want[q]&&same&&txt=='$'+want[q].toLocaleString('en');if(!g)bad++;console.log(g?'PASS':'FAIL','quest',q,'money +'+dm,'tools same',same,'dialog',txt)}
console.log('errors',errs);console.log(bad||errs.length?'FAILS':'ALL PASS');await b.close()})();
