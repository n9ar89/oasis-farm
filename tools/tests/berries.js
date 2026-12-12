// v97 energy as in Back to Nature: 5 hearts at the start; 10 sidr berries, each half a heart (10 energy) for good, 10 hearts with all; quests pay money instead of hearts; old saves
const {chromium}=require('playwright');
(async()=>{const b=await chromium.launch({args:['--use-angle=swiftshader','--enable-unsafe-swiftshader']});
const p=await b.newPage({viewport:{width:896,height:414}});const errs=[];p.on('pageerror',e=>errs.push(e.message));
await p.goto('file://'+process.argv[2]);await p.waitForFunction(()=>window._farm,null,{timeout:120000});await p.waitForTimeout(1000);
let bad=0;const ok=(c,m)=>{if(!c)bad++;console.log(c?'PASS':'FAIL',m)};
const E=(f,a)=>p.evaluate(f,a),W=ms=>p.waitForTimeout(ms);
const toast=()=>E(()=>document.getElementById('toast').textContent),box=()=>E(()=>document.getElementById('dlg').hidden?'':document.getElementById('box').innerText);
// stand so (x,y) is the tile in front (facing up), then press A with fixed random numbers
const face=async(x,y)=>{await E(([x,y])=>{const S=_farm.S;S.in=null;S.p={x,y:y+1,a:Math.PI}},[x,y]);await W(300)};
const act=async(seq=[])=>{await p.waitForFunction(()=>!_farm.anim,null,{timeout:30000});await E(seq=>{const R0=Math.random,s=seq.slice();Math.random=()=>s.length?s.shift():R0();try{_farm.act()}finally{Math.random=R0}},seq);await W(900)};
const st=()=>E(()=>{const S=_farm.S,k=window.__seen;window.__seen=null;return{m:S.maxE,e:S.energy,b:S.bry,k}});
const hearts=()=>E(()=>[...document.querySelectorAll('#hearts svg')].map(s=>[+s.querySelectorAll('rect')[1].getAttribute('width')/24,+s.querySelectorAll('rect')[0].getAttribute('width')/24]));
const got=async(bit,m,what)=>{await p.waitForFunction(()=>!_farm.anim,null,{timeout:30000});const s=await st(); // the first find can lag while swiftshader builds its shaders
ok(s.m==m&&(s.b>>bit&1)==1,`${what}: +half a heart (max ${s.m}, bits ${s.b.toString(2)})`);return s};

await E(()=>{setInterval(()=>{if(__T.findK)window.__seen=__T.findK},30);__close();const S=_farm.S;S.min=600;S.dn=1;S.season=0;S.wx='sun';S.money=0;S.energy=50;_farm.hud()});
let s=await st();ok(s.m==100&&s.b==0,'a new game: 5 hearts (100), no berries');
let h=await hearts();ok(h.length==5&&h.every(([c])=>c==1),'HUD: 5 whole hearts');

// 3: dug up by the cave rocks with the hoe
const dig=await E(()=>__T.BRY.dig);await E(()=>{_farm.S.tool='hoe'});
await face(dig[0]+2,dig[1]);await act();ok((await st()).m==100,'hoeing other sand by the rocks: nothing');
await face(dig[0],dig[1]);await act();s=await got(2,110,'dug up by the cave rocks');ok(s.e==60&&s.k=='o_bry','energy +10 and the berry is held up');
h=await hearts();ok(h.length==6&&h[5][0]==.5&&h.slice(0,5).every(([c])=>c==1),'HUD: a sixth heart, half a one: '+JSON.stringify(h));
await act();ok((await st()).m==110,'the same spot gives nothing twice');

// 4: the sidr by the hot spring
const tr=await E(()=>__T.BRY.tree);ok(await E(t=>__T.tileAt(...t),tr)==36,'the sidr tree tile');
await face(tr[0],tr[1]);await act();await got(3,120,'the sidr drops one');
h=await hearts();ok(h.length==6&&h.every(([c])=>c==1),'HUD: 6 whole hearts');
await act();ok((await st()).m==120&&/one berry/.test(await toast()),'the sidr gives one only: '+await toast());

// 7: the falaj after 5 crops (A without the can opens it; with the can it fills the can)
const fj=await E(()=>{const M=__T.M;for(let y=1;y<M.length;y++)for(let x=0;x<M[y].length;x++)if(M[y][x]==2&&[0,1,6].includes(M[y-1][x]))return[x,y]}); // the falaj runs along the bottom wall: stand above it facing down
await E(()=>{const S=_farm.S;S.tool='can';S.water=0;S.bag={tom:5,alf:3,eggs:2}});await E(([x,y])=>{_farm.S.p={x,y:y-1,a:0}},fj);await W(300);await act();
ok(await E(()=>_farm.S.water>0)&&!(await box()),'with the can: the falaj fills it');
await E(()=>{_farm.S.tool='hoe'});await act();let t=await box();ok(/The falaj/.test(t)&&/Thrown: 0 of 5/.test(t),'without the can: the falaj dialog');
ok(await E(()=>[...document.querySelectorAll('[data-fj]')].map(b=>b.dataset.fj).join())=='tom','only crops can go in (not fodder or eggs)');
for(let i=0;i<4;i++)await E(()=>document.querySelector('[data-fj]').click());
ok(await E(()=>_farm.S.fj==4&&_farm.S.bag.tom==1)&&/Thrown: 4 of 5/.test(await box())&&(await st()).m==120,'4 crops: no berry yet');
await E(()=>document.querySelector('[data-fj]').click());await W(300);s=await got(6,130,'the fifth crop: the falaj gives one');ok(!(await box())&&s.k=='o_bry','the dialog closes and the berry is held up');
await W(1500);await E(()=>{_farm.S.water=0});await act();ok(!(await box())&&await E(()=>_farm.S.water>0),'after that the falaj just fills the can');

// 6: Abu Salem sells one on Thursdays
await E(()=>{const S=_farm.S;S.dn=3;S.money=6000;__close();__T.shop()});ok(!/Sidr berry/.test(await box()),'not on a Wednesday');
await E(()=>{_farm.S.dn=4;__close();__T.shop()});t=await box();ok(/Sidr berry/.test(t)&&/\$5000/.test(t),'on Thursday Abu Salem has one for $5000');
await E(()=>document.querySelector('[data-bry]').click());s=await got(5,140,'bought on Thursday');ok(await E(()=>_farm.S.money)==1000&&/Eaten/.test(await box())&&!(await E(()=>document.querySelector('[data-bry]'))),'paid $5000, the row says eaten');
await E(()=>{_farm.S.money=6000;__close();__T.shop()});ok(!(await E(()=>document.querySelector('[data-bry]'))),'only one to buy');await E(()=>__close());

// 8 and 9: Noura and Bu Yousef at 5 friendship hearts
await E(()=>{const S=_farm.S;S.dn=8;S.fr['g:store']={p:39,t:-1,g:-1,r:1};__T.keeper('g:store')});ok((await st()).m==140&&!/sidr berry/.test(await box()),'Noura at 4 hearts: no berry');
await E(()=>{const S=_farm.S;S.fr['g:store']={p:49,t:-1,g:-1,r:1};__close();__T.keeper('g:store')});t=await box();await got(7,150,'Noura at 5 hearts');ok(/Noura gives you a sidr berry/.test(t),'she says so: '+t.split('\n').find(l=>/berry/.test(l)));
await E(()=>{__close();_farm.S.fr['g:store'].t=-1;__T.keeper('g:store')});ok((await st()).m==150&&!/sidr berry/.test(await box()),'only once from Noura');
await E(()=>{const S=_farm.S;S.kit.rod=1;S.fr.beach={p:49,t:-1,g:-1,r:1};__close();__T.keeper('beach')});t=await box();await got(8,160,'Bu Yousef at 5 hearts');ok(/Bu Yousef gives you a sidr berry/.test(t),'he says so');
await E(()=>{__close();_farm.S.fr.beach.t=-1;__T.keeper('beach')});ok((await st()).m==160,'only once from Bu Yousef');await E(()=>__close());

// 10: 1001 items shipped
const cr=await E(()=>{const M=__T.M;for(let y=1;y<M.length-1;y++)for(let x=0;x<M[y].length;x++)if(M[y][x]==8&&[0,1,6].includes(M[y+1][x]))return[x,y]});
const ship=async()=>{await face(...cr);await act();await E(()=>document.querySelector('[data-sd=tom][data-v="1"]').click());await E(()=>document.querySelector('[data-x=ship]').click());await W(400)};
await E(()=>{const S=_farm.S;S.st.shipped=999;S.bag={tom:2};S.q=99});await ship();ok((await st()).m==160&&await E(()=>_farm.S.st.shipped)==1000,'1000 shipped: not yet');
await ship();s=await got(9,170,'the 1001st item shipped');ok(s.k=='o_bry','held up at the crate');

// 5: a winter sea catch (spring never gives one)
const SX=await E(()=>__R.SX);
const fish=async(season,r)=>{await E(s=>{const S=_farm.S;S.season=s;S.kit.rod=1;S.tool='rod';_farm.setTool();S.energy=S.maxE},season);await E(SX=>{const S=_farm.S;S.in=null;S.p={x:SX+5,y:10,a:Math.PI/2}},SX);await W(900);
 await act();await p.waitForFunction(()=>__T.fishing&&__T.fishing.bit,null,{timeout:60000});await E(r=>{const R0=Math.random,s=[r];Math.random=()=>s.length?s.shift():R0();try{_farm.act()}finally{Math.random=R0}},r);
 await p.waitForFunction(()=>!__T.fishing&&!__T.fly,null,{timeout:60000});await W(300)};
await fish(0,.01);ok((await st()).m==170,'spring sea: a fish, no berry');await p.waitForFunction(()=>!_farm.anim,null,{timeout:30000});
await fish(3,.5);ok((await st()).m==170,'winter sea, unlucky: a fish');await p.waitForFunction(()=>!_farm.anim,null,{timeout:30000});
const fishes=await E(()=>Object.keys(_farm.S.bag).filter(k=>/^fish/.test(k)).reduce((n,k)=>n+_farm.S.bag[k],0));
await fish(3,.01);s=await got(4,180,'winter sea, lucky: a sidr berry');ok(s.k=='o_bry'&&await E(()=>Object.keys(_farm.S.bag).filter(k=>/^fish/.test(k)).reduce((n,k)=>n+_farm.S.bag[k],0))==fishes,'no fish with it, the berry is held up');
await p.waitForFunction(()=>!_farm.anim,null,{timeout:30000});await fish(3,.01);ok((await st()).m==180,'only one from the sea');
await p.waitForFunction(()=>!_farm.anim,null,{timeout:30000});

// 1 and 2: the cave (one each half; cave.js digs them); all ten: 10 hearts, never more
await E(()=>{const S=_farm.S;S.in='cave';__T.goFloor(3);S.tool='hoe'});
const cdig=async f=>{await E(f=>{__T.goFloor(f);const c=__T.cv(),R=__T.ROOMS.cave;_farm.S.p={x:R.ox+7,y:R.oz+6,a:Math.PI}},f);await W(300);await act([.9,.01])};
await cdig(3);await got(0,190,'cave floors 1-10');await cdig(14);s=await got(1,200,'cave floors 11-20');ok(s.b==1023,'all ten found');
await E(()=>{const S=_farm.S;S.energy=S.maxE;_farm.hud()});h=await hearts();ok(h.length==10&&h.every(([c,m])=>c==1&&m==1),'HUD: 10 whole hearts, as in Back to Nature');
ok(/10 of 10 hearts/.test(await E(()=>document.getElementById('hearts').parentElement.getAttribute('aria-label'))),'the energy label says 10 of 10');

// quests pay money, never hearts
const q=await E(()=>{const S=_farm.S,o=[];__close();S.in=null;
 for(const[i,k,n]of[[2,'harvested',60],[5,'earned',30000],[8,'cooked',20],[11,'earned',120000],[13,'harvested',2000],[18,'rare',5]]){S.st={};S.q=i;S.st[k]=n;const m=S.money,e=S.maxE;_farm.checkQ();
  o.push([i+1,S.q==i+1,S.money-m,S.maxE==e,/heart/.test(document.querySelector('#box .reward').innerText)]);__close()}return o});
const want={3:1500,6:4000,9:3000,12:8000,14:15000,19:5000};
for(const[n,adv,dm,same,hw]of q)ok(adv&&dm==want[n]&&same&&!hw,`quest ${n}: $${dm}, no heart`);

// old saves: quest hearts go, their new money comes; a cave berry counts half a heart; energy never above the new max
const old=async(q,br,money)=>{await E(([q,br,money])=>{const S=JSON.parse(JSON.stringify(_farm.S));delete S.bry;S.in=null;S.q=q;S.money=money;S.maxE=240;S.energy=240;S.cv=Object.assign(S.cv||{},{br});localStorage.setItem('oasis-farm-3d',JSON.stringify(S))},[q,br,money]);
 await p.reload();await p.waitForFunction(()=>window._farm,null,{timeout:120000});await W(500);return E(()=>{const S=_farm.S;return[S.bry,S.maxE,S.energy,S.money,'br' in S.cv]})};
let o=await old(20,1,1000);ok(JSON.stringify(o)=='[1,110,110,20500,false]','old save, every quest done, one cave berry: '+JSON.stringify(o));
o=await old(6,3,0);ok(JSON.stringify(o)=='[3,120,120,3500,false]','old save at quest 7, both cave berries: '+JSON.stringify(o));
await p.reload();await p.waitForFunction(()=>window._farm,null,{timeout:120000});await W(500);
ok(JSON.stringify(await E(()=>[_farm.S.bry,_farm.S.maxE,_farm.S.money]))=='[3,120,3500]','loading again pays nothing twice');

console.log('errors',errs);console.log(bad||errs.length?'FAILS':'ALL PASS');await b.close()})();
