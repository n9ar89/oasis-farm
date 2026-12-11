// v84: quest 1 gives 2 bags of the season's seeds (winter: turnip)
const {chromium}=require('playwright');
(async()=>{const b=await chromium.launch({args:['--use-angle=swiftshader','--enable-unsafe-swiftshader']});
const p=await b.newPage({viewport:{width:896,height:414}});const errs=[];p.on('pageerror',e=>errs.push(e.message));
await p.goto('file://'+process.argv[2]);await p.waitForFunction(()=>window._farm,null,{timeout:120000});await p.waitForTimeout(1000);
const r=await p.evaluate(()=>{const S=_farm.S,o=[];__close();
 for(const sea of[0,1,2,3]){S.season=sea;S.q=0;S.st.tilled=36;const before={...S.seeds};_farm.checkQ();
  const got=Object.keys(S.seeds).filter(k=>S.seeds[k]!=before[k]).map(k=>k+'+'+(S.seeds[k]-(before[k]||0)));
  o.push([sea,S.q,got.join(),document.getElementById('box').innerText.match(/(?:Reward|الجائزة): ([^\n]+)/)?.[1]]);__close()}
 return o});
const want=['tur+2','tom+2','egg+2','tur+2'];let bad=0;
for(const[sea,q,got,txt]of r){const g=q==1&&got==want[sea];if(!g)bad++;console.log(g?'PASS':'FAIL','season',sea,got,'|',txt)}
console.log('errors',errs);console.log(bad||errs.length?'FAILS':'ALL PASS');await b.close()})();
