// v99 as in Back to Nature: a free axe and sickle (upgraded like the hoe), stumps/branches/weeds on the field (a new game, old saves on empty plots,
// 3-6 more after a sandstorm), wood for Bu Nasser's buildings (he sells it), grass cut only with the sickle, the milker and clippers from Abu Fahad
const {chromium}=require('playwright');
(async()=>{const b=await chromium.launch({args:['--use-angle=swiftshader','--enable-unsafe-swiftshader']});
const p=await b.newPage({viewport:{width:896,height:414}});const errs=[];p.on('pageerror',e=>errs.push(e.message));
await p.goto('file://'+process.argv[2]);await p.waitForFunction(()=>window._farm,null,{timeout:120000});await p.waitForTimeout(1000);
let bad=0;const ok=(c,m)=>{if(!c)bad++;console.log(c?'PASS':'FAIL',m)};
const E=(f,a)=>p.evaluate(f,a),W=ms=>p.waitForTimeout(ms);
const box=()=>E(()=>document.getElementById('dlg').hidden?'':document.getElementById('box').innerText),toast=()=>E(()=>document.getElementById('toast').textContent);
const count=()=>E(()=>{const c={st:0,br:0,wd:0};for(const k in _farm.S.F)if(_farm.S.F[k].d)c[_farm.S.F[k].d]++;return c});
const stand=async(x,y,a=0)=>{await p.waitForFunction(()=>!_farm.anim,null,{timeout:30000});await E(([x,y,a])=>{const S=_farm.S;S.in=null;S.p={x,y,a}},[x,y,a]);await W(300)};
const use=async lv=>{await p.waitForFunction(()=>!_farm.anim,null,{timeout:30000});await E(l=>_farm.act(l),lv);await W(800)};
const hold=async k=>{await E(k=>{_farm.S.tool=k;_farm.setTool();_farm.hud()},k);await W(100)};
const put=(o)=>E(o=>{const S=_farm.S;for(const k in S.F)if(S.F[k].d){delete S.F[k];_farm.rebuild(k)}for(const[k,v]of Object.entries(o)){S.F[k]=v;_farm.rebuild(k)}},o);
const F=k=>E(k=>_farm.S.F[k]||null,k),en=()=>E(()=>_farm.S.energy),click=async s=>{await E(s=>document.querySelector('#box '+s).click(),s);await W(300)};

// a new game: the field starts with 8 stumps, 20 branches and 30 weeds; the axe and sickle are in the bag
ok(JSON.stringify(await count())=='{"st":8,"br":20,"wd":30}','new game: 8 stumps, 20 branches, 30 weeds on the field');
ok(await E(()=>Object.keys(_farm.S.F).every(k=>{const[x,y]=k.split(',').map(Number);return __T.M[y][x]==1})),'all of it on field plots');
await E(()=>{__close();const S=_farm.S;S.min=600;S.dn=1;S.wx='sun';S.season=0;S.money=50000;S.energy=S.maxE=200;S.bag={}});
await E(()=>{_farm.hud();document.getElementById('bagBtn').click()});await W(300);let t=await box();
ok(/Axe/.test(t)&&/Sickle/.test(t)&&!/Milker|Clippers|undefined/.test(t),'bag: axe and sickle, no milker or clippers yet');await E(()=>__close());

// the hoe cannot till a stump; the axe takes 6 chops (2 energy and +0.5% each) and gives 6 wood; a branch is 1 chop and 1 wood
await put({'10,8':{d:'st',n:6},'11,8':{d:'br'},'12,8':{d:'wd'}});
await hold('hoe');await stand(10,7);await use(0);ok(!(await F('10,8')).t&&/Clear it first/.test(await toast()),'hoe on a stump: clear it first');
await hold('axe');let e=await en();for(let i=0;i<5;i++)await use(0);ok((await F('10,8')).n==1&&await E(()=>_farm.S.wood)==0,'5 chops: 1 left, no wood yet: '+await toast());
await use(0);ok(!(await F('10,8'))&&await E(()=>_farm.S.wood)==6&&await en()==e-12&&await E(()=>_farm.S.xp.axe)==3,'6th chop: the stump is gone, 6 wood, 12 energy, +3% axe experience');
await stand(11,7);await use(0);ok(!(await F('11,8'))&&await E(()=>_farm.S.wood)==7,'a branch: 1 chop, 1 wood');
await stand(12,7);e=await en();await use(0);ok(await F('12,8')&&await en()==e&&/stumps and branches/.test(await toast()),'the axe does nothing to weeds');
await hold('sickle');await use(0);ok(!(await F('12,8'))&&await en()==e-2&&await E(()=>_farm.S.xp.sickle)==.5,'the sickle cuts weeds: 2 energy, +0.5%');
await hold('hoe');await use(0);ok((await F('12,8')).t,'a cleared plot can be tilled');

// stronger axes: copper charged = 3 swings, gold charged = 1, platinum = 1 swing without charging
for(const[lv,ch,n]of[[1,1,3],[3,3,1],[4,0,1]]){await put({'14,8':{d:'st',n:6}});await E(l=>{_farm.S.up.al=l},lv);await hold('axe');await stand(14,7);let k=0;while(await F('14,8')&&k<8){await use(ch);k++}
  ok(k==n,`axe level ${lv}, charge ${ch}: a stump in ${k} swing${k>1?'s':''}`)}
await E(()=>{_farm.S.up.al=0});

// grass: by hand or another tool it says to use the sickle; the sickle cuts it into fodder and it regrows; charged sickle cuts a 3x3
await put({});await E(()=>{const S=_farm.S;for(const k of['16,8','17,8','18,8','16,9','17,9','18,9','16,10','17,10','18,10'])S.F[k]={t:true,w:false,c:{k:'alf',age:12}};for(const k of['16,8','17,8','18,8','16,9','17,9','18,9','16,10','17,10','18,10'])_farm.rebuild(k)});
await hold('hoe');await stand(17,7);await use(0);ok(!(await E(()=>_farm.S.bag.alf))&&/sickle/.test(await toast()),'grass with the hoe: cut it with the sickle');
await hold('sickle');await use(0);ok(await E(()=>_farm.S.bag.alf)==1&&(await F('17,8')).c.age==2,'sickle tap: 1 fodder, the grass regrows');
await E(()=>{_farm.S.up.sl=3});await stand(17,7);await use(3);ok(await E(()=>_farm.S.bag.alf)==9,'gold sickle charged: 3x3, 8 more fodder: '+await toast());
await E(()=>{_farm.S.up.sl=0});

// a sandstorm morning: 3-6 branches and weeds on empty plots only, never on crops; the morning says so
await put({});const before=await E(()=>Object.keys(_farm.S.F).length);
await E(()=>{const S=_farm.S;S.fc='sand';__sleep(false)});t=await box();const c=await count(),n=c.br+c.wd;
ok(n>=3&&n<=6&&!c.st&&await E(()=>Object.keys(_farm.S.F).length)==before+n,`sandstorm: ${n} branches and weeds, only on empty plots`);
ok(/sandstorm blew branches and weeds/.test(t),'the morning tells you');
await E(()=>{__close();const S=_farm.S;S.wx='sun';S.min=600});

// buildings need wood; Bu Nasser sells it at $50
await E(()=>{const S=_farm.S;S.wood=0;S.up.house=0;S.bld=null;__close();__T.keeper('build')});await click('[data-x=builds]');
t=await box();ok(/needs 100 wood/.test(t)&&await E(()=>document.querySelector('#box [data-bld=house]').disabled),'house: needs 100 wood, button off without it');
const m0=await E(()=>_farm.S.money);await click('[data-wood="50"]');await click('[data-wood="50"]');
ok(await E(()=>_farm.S.wood)==100&&await E(()=>_farm.S.money)==m0-5000,'bought 100 wood for $5000');
await click('[data-bld=house]');ok(await E(()=>_farm.S.wood)==0&&await E(()=>_farm.S.bld)=='house','building the house took the 100 wood');
await E(()=>{__close();_farm.S.bld=null});

// Bu Nasser upgrades all four tools
await E(()=>{const S=_farm.S;S.fix=null;S.xp.axe=100;S.bag={o_cu:1};__close();__T.tools()});await W(200);t=await box();
ok(/Axe/.test(t)&&/Sickle/.test(t)&&/Copper axe: cuts a stump in 3 charged swings/.test(t)&&/Copper sickle: cuts up to 3 plots/.test(t),'tool upgrades list the axe and sickle');
await click('[data-upg=axe][data-l="1"]');ok(await E(()=>JSON.stringify(_farm.S.fix&&[_farm.S.fix.k,_farm.S.fix.l]))=='["axe",1]','the axe goes to Bu Nasser for copper');
await E(()=>{const S=_farm.S;S.dn+=3;__close();__T.tools()});await W(200);await click('[data-upg=get]');ok(await E(()=>_farm.S.up.al)==1&&await E(()=>_farm.S.tool)=='axe','collected a copper axe');
await E(()=>__close());

// milking needs the milker and shearing the clippers, from Abu Fahad
await E(()=>{const S=_farm.S;S.an=[{t:'cow',f:0,r:1,d:0,h:0,out:1},{t:'sheep',f:0,r:1,d:4,h:0,out:1}];S.bag={};__T.drawAnimals()});await W(300);
const near=async i=>{const q=await E(i=>{const v=__T.AV.find(v=>v.a===_farm.S.an[i]);return [v.G.position.x,v.G.position.z]},i);await E(q=>{_farm.S.in=null;_farm.S.p={x:q[0]-.75,y:q[1],a:Math.PI/2}},q);await W(200)};
await hold('hoe');await near(0);await use(0);ok(!(await E(()=>_farm.S.bag.milkS))&&/milker from Abu Fahad/.test(await toast()),'no milker: no milk, buy one from Abu Fahad');
await E(()=>{__close();__T.keeper('ranch')});await click('[data-x=barn]');t=await box();ok(/Milker · \$2000/.test(t)&&/Clippers · \$1800/.test(t),'Abu Fahad: milker $2000, clippers $1800');
const m1=await E(()=>_farm.S.money);await click('[data-gear=milker]');await click('[data-gear=clip]');ok(await E(()=>_farm.S.kit.milker&&_farm.S.kit.clip)&&await E(()=>_farm.S.money)==m1-3800,'bought both for $3800');
await E(()=>__close());await hold('hoe');await near(0);await use(0);ok(!(await E(()=>_farm.S.bag.milkS))&&/Hold the milker/.test(await toast()),'holding the hoe: hold the milker');
await hold('milker');await near(0);await use(0);ok(await E(()=>_farm.S.bag.milkS)==1,'milker: milked the cow');
await hold('clip');await near(1);await use(0);ok(await E(()=>_farm.S.bag.woolS)==1,'clippers: sheared the sheep');

// old saves: debris only on empty plots, owners of cows and sheep keep milking and shearing
await E(()=>{const S=JSON.parse(JSON.stringify(_farm.S));for(const k in S.F)if(S.F[k].d)delete S.F[k];S.F={'8,6':{t:true,w:false,c:{k:'tom',age:3}},'9,6':{t:true,w:false,c:null}};delete S.jk;delete S.wood;delete S.xp.axe;delete S.xp.sickle;delete S.up.al;delete S.up.sl;S.kit={};S.in=null;localStorage.setItem('oasis-farm-3d',JSON.stringify(S))});
await p.reload();await p.waitForFunction(()=>window._farm,null,{timeout:120000});await W(800);
const o=await E(()=>{const S=_farm.S;return{c:Object.values(S.F).filter(f=>f.d).length,tom:S.F['8,6'].c&&S.F['8,6'].c.k,till:S.F['9,6'].t&&!S.F['9,6'].d,kit:[S.kit.milker,S.kit.clip],xp:[S.xp.axe,S.xp.sickle],up:[S.up.al,S.up.sl],wood:S.wood}});
ok(o.c==58&&o.tom=='tom'&&o.till&&o.kit.join()=='1,1'&&o.xp.join()=='0,0'&&o.up.join()=='0,0'&&o.wood===0,'old save: 58 on empty plots, crops kept, free milker and clippers for the animals '+JSON.stringify(o));

console.log('errors',errs);console.log(bad||errs.length?'FAILS':'ALL PASS');await b.close()})();
