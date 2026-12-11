// v85 weather: chances, cloudy grazing, morning/TV text, winter sun look
const {chromium}=require('playwright');
(async()=>{const b=await chromium.launch({args:['--use-angle=swiftshader','--enable-unsafe-swiftshader']});
const p=await b.newPage({viewport:{width:896,height:414}});const errs=[];p.on('pageerror',e=>errs.push(e.message));
await p.goto('file://'+process.argv[2]);await p.waitForFunction(()=>window._farm,null,{timeout:120000});await p.waitForTimeout(1000);
let bad=0;const ok=(c,m)=>{if(!c)bad++;console.log(c?'PASS':'FAIL',m)};
// chances: run many nights' forecasts with Math.random stubbed to an even spread
const cnt=await p.evaluate(()=>{const S=_farm.S,c={},R=Math.random;__close();S.an=[];
 for(const sea of[0,3])for(let i=0;i<100;i++){S.season=sea;S.day=5;S.in='house';Math.random=()=>(i+.5)/100;__T.sleep(false);Math.random=R;S.season=sea;S.day=5;
  const k=sea+':'+S.fc;c[k]=(c[k]||0)+1;__close()}return c});
ok(JSON.stringify(cnt)==JSON.stringify({'0:sun':40,'0:cloud':15,'0:rain':30,'0:sand':15,'3:snow':50,'3:sun':50})||(cnt['0:sun']==40&&cnt['0:cloud']==15&&cnt['0:rain']==30&&cnt['0:sand']==15&&cnt['3:snow']==50&&cnt['3:sun']==50),'chances '+JSON.stringify(cnt));
await p.waitForTimeout(500);
// cloudy day: animal outside grazes, stays well; morning text mentions no rain
const g=await p.evaluate(()=>{const S=_farm.S;__close();S.season=0;S.day=5;S.money=99999;S.an=[{t:'cow',f:0,r:0,d:0,h:100,out:1}];__T.drawAnimals();S.wx='cloud';S.fc='cloud';S.in='house';__T.sleep(false);
 return {f:S.an[0].f,s:S.an[0].s||0,wx:S.wx,t:document.getElementById('box').innerText}});
ok(/(grazed in the pasture|رعت في المرعى)/.test(g.t)&&!g.s,'cloudy day: cow grazed and is not sick '+JSON.stringify([g.s]));
ok(g.wx=='cloud'&&/(no rain|ما فيه مطر)/.test(g.t),'morning says cloudy, no rain');
await p.waitForTimeout(500);
// winter sun: no falling snow particles; winter snow: particles on
const v=await p.evaluate(async()=>{const S=_farm.S,o=[];__close();S.in=null;S.season=3;for(const w of['sun','snow','cloud']){S.wx=w;await new Promise(r=>setTimeout(r,400));o.push(__R.scene.children.find(c=>c.isPoints).visible)}return o});
ok(v.join()=='false,true,false','particles winter sun/snow/cloud '+v);
console.log('errors',errs);console.log(bad||errs.length?'FAILS':'ALL PASS');await b.close()})();
