// Main suite (123 checks, English): farming, tools, quests, animals, pasture, sickness, fishing, friends, marriage, rooms
const {chromium}=require('playwright');
(async()=>{const b=await chromium.launch({args:['--use-angle=swiftshader','--enable-unsafe-swiftshader']});
const p=await b.newPage({viewport:{width:1000,height:700}});const errs=[];p.on('pageerror',e=>errs.push(e.message));
let fails=0;const ok=(c,m)=>{if(!c)fails++;console.log((c?'PASS ':'FAIL ')+m)};
await p.goto('file://'+process.argv[2]);await p.waitForFunction(()=>window._farm,null,{timeout:90000});
const E=(f,a)=>p.evaluate(f,a),W=ms=>p.waitForTimeout(ms);
const box=()=>E(()=>document.getElementById('box').textContent),toast=()=>E(()=>document.getElementById('toast').textContent);
const at=async(x,y,a)=>{await E(([x,y,a])=>{const S=_farm.S;S.in=null;S.p={x,y,a}},[x,y,a]);await W(900)};
const act=async()=>{await p.waitForFunction(()=>!_farm.anim,null,{timeout:30000});await E(()=>_farm.act());await W(700)};
const click=async s=>{await E(s=>document.querySelector('#box '+s).click(),s);await W(400)};
await E(()=>{__close();const S=_farm.S;S.min=660;S.dn=1;S.wx='sun';S.money=90000});
const SX=await E(()=>__R.SX),BU=await E(()=>__T.FISH.G.position.x); // the sea's first column and Bu Yousef's x (v94 moved both)
// walk through the east gate onto the beach
await at(37,10,Math.PI/2);await p.keyboard.down('ArrowRight');await p.waitForFunction(()=>_farm.S.p.x>40.5,null,{timeout:30000}).catch(()=>0);await p.keyboard.up('ArrowRight');
let x=await E(()=>_farm.S.p.x);ok(x>40,'walk through east gate x='+x.toFixed(2));
await at(SX+2,10,Math.PI/2);await p.keyboard.down('ArrowRight');await W(16000);await p.keyboard.up('ArrowRight');
x=await E(()=>_farm.S.p.x);ok(x>SX+4.5&&x<SX+6.8,'walk onto pier, stop at end x='+x.toFixed(2));
await at(SX-2,12,Math.PI/2);await p.keyboard.down('ArrowRight');await W(3000);await p.keyboard.up('ArrowRight');
x=await E(()=>_farm.S.p.x);ok(x<SX-.2,'sea blocks walking x='+x.toFixed(2));
// v94 the hot spring: wading in sinks you to the waist; every 15 game minutes in the water gives one heart (20 energy) back, up to full
const hs=await E(()=>[__T.HSX,__T.HSY,__T.HR]);await at(hs[0],hs[1],0);ok(await E(()=>__T.P.position.y)<-.4,'waist deep in the middle of the hot spring');
await E(()=>{_farm.S.energy=40;__T.soakT=14.9});await W(1500);ok(await E(()=>_farm.S.energy)==60,'15 minutes in the spring: one heart back');
await E(()=>{_farm.S.energy=_farm.S.maxE;__T.soakT=14.9});await W(1500);ok(await E(()=>_farm.S.energy==_farm.S.maxE),'never past full');
await at(hs[0]+hs[2]-.05,hs[1],0);ok(await E(()=>__T.P.position.y)==0,'on the rim stones you stand on the sand');
await at(hs[0]+hs[2]+2,hs[1],0);ok(await E(()=>__T.P.position.y==0&&__T.soakT==0),'out of the water: dry again, the timer starts over');
// fisherman: rod on first talk
await at(BU,9,Math.PI);await act();let t=await box();ok(t.includes('Bu Yousef')&&t.includes('fishing rod'),'Bu Yousef gives a rod');
ok(await E(()=>_farm.S.kit.rod)==1,'kit.rod=1');ok(await E(()=>__T.fr('beach').p)==1,'talk +1 friendship');
await click('[data-x=close]');await act();ok(await E(()=>__T.fr('beach').p)==1,'second talk same day no +1');await click('[data-x=close]');
await E(()=>{_farm.S.min=1100});await at(BU,9,Math.PI);await act();t=await toast();ok(t.includes('6 am to 6 pm'),'Bu Yousef away after 6 pm: '+t);await E(()=>{_farm.S.min=660});
// fishing
await E(()=>{_farm.S.tool='rod';_farm.setTool()});await at(SX+5,10,Math.PI/2);
const e0=await E(()=>_farm.S.energy);await act();ok(await E(()=>!!__T.fishing),'cast starts fishing');ok(await E(()=>_farm.S.energy)==e0-2,'cast costs 2 energy');
await p.waitForFunction(()=>__T.fishing&&__T.fishing.on,null,{timeout:30000});ok(await E(()=>__T.bobY()>-.3),'float landed on the water');await act();ok(await E(()=>!!__T.fishing&&!!__T.fly),'too soon: the float swings back');await p.waitForFunction(()=>!__T.fishing&&!__T.fly&&!_farm.anim,null,{timeout:60000});t=await toast();ok(t.includes('Too soon'),'too soon: '+t);
await act();await p.waitForFunction(()=>__T.fishing&&__T.fishing.bit,null,{timeout:60000});await E(()=>_farm.act());ok(await E(()=>!!(__T.fly&&__T.fly.k)),'the fish flies out of the sea');
await p.waitForFunction(()=>_farm.anim&&_farm.anim.k=='show',null,{timeout:30000});ok(await E(()=>__T.fishG.visible&&_farm.anim.d==1.5),'you hold the fish up (1.5 s)');ok((await toast()).includes('You caught'),'caught toast');await p.waitForFunction(()=>!__T.fishing&&!__T.fly&&!_farm.anim,null,{timeout:60000});ok(await E(()=>!__T.fishG.visible),'fish put away after');
let bag=await E(()=>JSON.stringify(_farm.S.bag));ok(/fish[SML]/.test(bag),'caught a fish '+bag);ok(await E(()=>_farm.S.st.fish)==1,'fish stat 1');
await act();await p.waitForFunction(()=>__T.fishing&&__T.fishing.bit,null,{timeout:60000});await p.waitForFunction(()=>!__T.fishing,null,{timeout:30000});ok((await toast()).includes('got away'),'it got away after the window');await p.waitForFunction(()=>!__T.fishing&&!__T.fly&&!_farm.anim,null,{timeout:60000});
await act();await p.waitForFunction(()=>__T.fishing&&__T.fishing.on,null,{timeout:30000});await p.keyboard.down('ArrowLeft');await W(600);await p.keyboard.up('ArrowLeft');ok(!(await E(()=>!!__T.fishing)),'walking reels in');
// gargoor
await at(BU,9,Math.PI);await act();await click('[data-x=trap]');t=await box();ok(t.includes('gargoor'),'trap dialog');await click('[data-trap]');
ok(await E(()=>_farm.S.kit.trap)==1,'bought trap');await E(()=>__close());
await at(SX+5,10,0);await act();t=await toast();ok(t.includes('empty'),'trap empty first day: '+t);
await E(()=>{__sleep(false);__close();const S=_farm.S;S.min=660;S.wx='sun'});ok(await E(()=>_farm.S.trap.length)==2,'trap fills at night');
const f0=await E(()=>_farm.S.st.fish);await at(SX+5,10,0);await act();ok(await E(()=>_farm.S.st.fish)==f0+2&&await E(()=>_farm.S.trap.length)==0,'pulled trap: '+await toast());
// shopkeepers: friendship, gifts, rewards, discount
const enterShop=async x=>{await at(x,-12.1,Math.PI);await act();await E(()=>{const S=_farm.S;S.p.y-=4;S.p.a=Math.PI});await W(900);await act()};
await E(()=>{const S=_farm.S;S.min=660;S.dn=8;S.day=9;S.wx='sun'});
await enterShop(30);t=await box();ok(t.includes('Abu Salem')&&t.includes('Give a gift'),'Abu Salem keeper dialog with gift');
await E(()=>{_farm.S.bag.dates=5});await click('[data-x=gift]');t=await box();ok(t.includes('A gift for Abu Salem'),'gift list');await click('[data-gift=dates]');
ok(await E(()=>__T.fr('store').p)==6,'loved gift +5 (+1 talk) = '+await E(()=>__T.fr('store').p));ok((await box()).includes('favourite'),'love reply');
ok(await E(()=>document.querySelector('#box [data-x=gift]').disabled),'one gift a day');
await E(()=>{__T.fr('store').p=29;__T.fr('store').t=-1});await click('[data-x=close]');await act();t=await box();ok(t.includes('teaches you to cook')&&await E(()=>_farm.S.rc.d_luq)==1,'3 hearts: recipe');
await E(()=>{__T.fr('store').p=59;__T.fr('store').t=-1});await click('[data-x=close]');await act();t=await box();ok(t.includes('10% off'),'6 hearts: discount');
await click('[data-x=seeds]');t=await box();ok(t.includes('$108')&&t.includes('Friends get 10% off'),'seeds 10% off (turnip $108)');
const m0=await E(()=>_farm.S.money);await click('[data-buy=tur][data-n="1"]');ok(await E(()=>_farm.S.money)==m0-108,'paid $108');
await E(()=>{__close();__T.fr('store').p=99;__T.fr('store').t=-1});const pa=await E(()=>_farm.S.seeds.palm);await act();t=await box();ok(t.includes('5 palm saplings')&&await E(()=>_farm.S.seeds.palm)==pa+5,'10 hearts: 5 saplings');
ok(await E(()=>_farm.S.st.friend)==10,'friend stat 10');await E(()=>__close());
// kitchen: new dishes
await E(()=>{const S=_farm.S;S.up.house=1;S.kit.pan=1;S.kit.pot=1;S.bag.fishS=2;S.bag.fishM=1;S.bag.oni=2;S.bag.eggG=2});
const cook=async k=>E(k=>{const S=_farm.S;const i=[...document.querySelectorAll('#box [data-cook]')];return i},k);
await E(()=>{_farm.S.in='house'});await W(300);
await E(()=>__T.kitchen());await W(400);t=await box();ok(t.includes('Grilled fish')&&t.includes('Mutabbaq zubaidi')&&t.includes('Bu Yousef teaches it at 3 ♥'),'kitchen lists new dishes, locked hint');
const grl=await E(()=>{const b=[...document.querySelectorAll('#box [data-cook]')].find(b=>b.closest('.row').textContent.includes('Grilled fish'));return [b.disabled,b.dataset.cook]});ok(!grl[0],'grilled fish cookable');
await click(`[data-cook="${grl[1]}"]`);ok(await E(()=>_farm.S.bag.d_grl)==1&&await E(()=>_farm.S.bag.fishS)==1,'cooked grilled fish, used smallest fish');
const sh=await E(()=>{const b=[...document.querySelectorAll('#box [data-cook]')].find(b=>b.closest('.row').textContent.includes('Shakshuka'));return b.disabled});ok(sh,'shakshuka needs tomato (golden eggs count as eggs)');
const lq=await E(()=>{const b=[...document.querySelectorAll('#box [data-cook]')].find(b=>b.closest('.row').textContent.includes('Luqaimat'));return b.closest('.row').textContent});ok(!lq.includes('teaches'),'luqaimat unlocked');
await E(()=>{__close();_farm.S.in=null});
// animals: love, brush, pasture, sickness, medicine
await E(()=>{const S=_farm.S;S.an=[{t:'cow',f:0,r:0,d:0},{t:'sheep',f:0,r:0,d:0},{t:'chick',f:0,r:0,d:0}];__T.drawAnimals()});
ok(await E(()=>_farm.S.an.every(a=>!a.h)),'new animals start at 0 love');
ok(await E(()=>__T.prod(_farm.S.an[0]))=='milkS','0 hearts: small milk');
await E(()=>{_farm.S.an[0].h=210});ok(await E(()=>__T.prod(_farm.S.an[0]))=='milkL','8 hearts: large milk');await E(()=>{_farm.S.an[0].h=0;_farm.S.an[2].h=200});ok(await E(()=>__T.prod(_farm.S.an[2]))=='eggG','8 hearts hen: golden egg');await E(()=>{_farm.S.an[2].h=0});
await enterShop(16);await click('[data-x=barn]');t=await box();ok(t.includes('Brush')&&t.includes('Medicine')&&t.includes('Cow ♥0'),'ranch: brush, medicine, hearts');
await click('[data-gear=brush]');ok(await E(()=>_farm.S.kit.brush)==1,'bought brush');await E(()=>__close());
// pasture sign
await at(29,14,0);await act();t=await box();ok(t.includes('Pasture')&&t.includes('0 of 2'),'pasture sign: cows and sheep only');await click('[data-x=out]');
ok(await E(()=>_farm.S.an.map(a=>a.out?1:0).join())=='1,1,0','barn animals out, hen still in');
await at(30,6,Math.PI/2);await act();t=await box();ok(t.includes('Hen yard')&&t.includes('0 of 1'),'hen yard sign');await click('[data-x=out]');
ok(await E(()=>_farm.S.an.every(a=>a.out)),'all out');await W(1500);
let pos=await E(()=>__T.AV.map(v=>[v.G.position.x,v.G.position.z,v.r,v.a.t]));ok(pos.every(([x,z,r,k])=>r===null&&(k=='chick'?x>31.5&&x<38.5&&z>3.9&&z<8.5:x>27.5&&x<38.5&&z>15.9&&z<21.5)),'each in its own pasture '+JSON.stringify(pos.map(q=>q.slice(0,2).map(n=>n.toFixed(1)))));
// talk and brush the cow outside
const near=async i=>{const q=await E(i=>{const v=__T.AV.find(v=>v.a===_farm.S.an[i]);return [v.G.position.x,v.G.position.z]},i);await E(q=>{_farm.S.in=null;_farm.S.p={x:q[0]-.75,y:q[1],a:Math.PI/2}},q);await W(200)};
await E(()=>{_farm.S.tool='brush';_farm.setTool()});
await near(0);await act();ok(await E(()=>_farm.S.an[0].h)==1,'brush +1: '+await toast());await near(0);await act();ok(await E(()=>_farm.S.an[0].h)==2,'talk +1 after brush: '+await toast());
await near(0);await act();ok(await E(()=>_farm.S.an[0].h)==2,'no more love today');
// sunny night: grazed and fed
await E(()=>{const S=_farm.S;S.wx='sun';S.season=0;__sleep(false);__close();S.wx='sun';S.min=660});
let an=await E(()=>_farm.S.an.map(a=>[a.h,a.r,a.s]));ok(an[0][0]==4&&an[0][1]==1&&!an[0][2],'cow grazed: love 2+1+1=4, milk ready '+JSON.stringify(an));
// collect small milk (v99: with the milker)
await E(()=>{const S=_farm.S;S.kit.milker=1;S.tool='milker';_farm.setTool()});await near(0);await act();ok(await E(()=>_farm.S.bag.milkS)==1,'milked small milk: '+await toast());
// rain night: sick
await E(()=>{const S=_farm.S,R=Math.random;S.wx='rain';Math.random=()=>.1;__sleep(false);Math.random=R;__close();S.wx='sun';S.min=660}); // v86: sickness is a 50% roll, forced here
an=await E(()=>_farm.S.an.map(a=>a.s));ok(an.every(s=>s==1),'all sick after rain outside');t=await box();
ok(await E(()=>_farm.S.an[0].r)==0,'sick cow gave no milk');
await enterShop(16);await click('[data-x=barn]');await click('[data-med=barn]');ok(await E(()=>_farm.S.an.filter(a=>a.s&&a.t!='chick').length)==1,'medicine cures one');await E(()=>__close());
// bring them in
await at(29,14,0);await act();await click('[data-x=in]');ok(await E(()=>_farm.S.an.map(a=>a.out?1:0).join())=='0,0,1','barn animals in');
await at(30,6,Math.PI/2);await act();await click('[data-x=in]');ok(await E(()=>_farm.S.an.every(a=>!a.out)),'all in');
await at(29,14,0);await act();t=await box();ok(t.includes('1 sick: it stays inside'),'sign shows the sick stay in');await click('[data-x=out]');ok(await E(()=>_farm.S.an.map(a=>a.out?1:0).join())=='1,0,0','out: the sick sheep stays in: '+await toast());
await at(29,14,0);await act();await click('[data-x=in]');ok(await E(()=>_farm.S.an.every(a=>!a.out)),'all in again');
await E(()=>{_farm.S.seeds.palm=1;_farm.S.tool='palm';_farm.setTool()});await at(36,6,Math.PI);await act();ok((await toast()).includes('Leave the pasture'),'no palms in the hen yard');await E(()=>{_farm.S.tool='hoe';_farm.setTool()});
pos=await E(()=>__T.AV.map(v=>v.r).sort());ok(pos.join()=='barn,barn,coop','back in their rooms '+pos);
// quests 15-17
await E(()=>{const S=_farm.S;S.q=14;S.st.fish=39;__close()});await at(SX+5,10,Math.PI/2);await E(()=>{_farm.S.tool='rod';_farm.setTool()});await act();
await p.waitForFunction(()=>__T.fishing&&__T.fishing.bit,null,{timeout:60000});await E(()=>_farm.act());await W(600);ok(await E(()=>_farm.S.q)==15,'quest 15 done after 40 fish');await p.waitForFunction(()=>!__T.fishing&&!__T.fly&&!_farm.anim,null,{timeout:60000});
await E(()=>{__close();const S=_farm.S;S.an[0].h=199;S.an[0].tk=0});await E(()=>{_farm.S.tool=null;_farm.setTool()});
await E(()=>{_farm.S.in='barn'});await W(300);
await E(()=>{const v=__T.AV.find(v=>v.a===_farm.S.an[0]);_farm.S.p={x:v.G.position.x-.75,y:v.G.position.z,a:Math.PI/2}});await W(200);await E(()=>_farm.act());await W(600);
ok(await E(()=>_farm.S.q)==17,'quests 16 and 17 done (friend already 10) at 8 hearts ('+await E(()=>JSON.stringify([_farm.S.an[0].h,_farm.S.q,_farm.S.st.love,_farm.S.in]))+') '+await toast());
await E(()=>{__close();_farm.S.in=null});
// Menu > Hearts
await E(()=>document.getElementById('menuBtn').click());await W(400);await click('[data-x=hearts]');t=await box();
ok(t.startsWith('Friendship')&&t.includes('CharactersAnimals')&&['Abu Salem','Abu Ali','Abu Fahad','Bu Nasser','Bu Yousef','Noura','Dana'].every(n=>t.includes(n))&&!t.includes('Cow 1'),'characters list '+t.slice(0,120));
ok(await E(()=>document.querySelectorAll('#box .fh.sm').length==9),'one hearts row each character');await click('[data-x=animals]');t=await box();
ok(t.startsWith('Friendship')&&await E(()=>document.querySelector('#box [data-x=animals]').className=='b1')&&['Cow 1','Sheep 1','Hen 1'].every(n=>t.includes(n))&&!t.includes('Abu Salem'),'animals list '+t.slice(0,120));
ok(await E(()=>document.querySelectorAll('#box .fh.sm').length==_farm.S.an.length),'one hearts row each animal');await click('[data-x=menu]');ok((await box()).includes('Save to file'),'back to the menu');await E(()=>__close());

// v72: the shopkeepers' daughters and marriage
const R0=n=>E(n=>{const R=__T.ROOMS[n];return R&&{ox:R.ox,oz:R.oz}},n);
const room=async(n,i,j,a)=>{await E(([n,i,j,a])=>{__close();const S=_farm.S,R=__T.ROOMS[n];S.in=n;S.p={x:R.ox+i,y:R.oz+j,a};__T.snap()},[n,i,j,a]);await W(900)};
await E(()=>{const S=_farm.S;S.min=660;S.dn=8;S.day=9;S.wx='sun';S.money=90000;S.up.house=0;__T.buildRoom('house')});
ok(await E(()=>Object.entries(__T.GIRLS).every(([r,g])=>__T.ROOMS[r].gl&&__T.ROOMS[r].g[g.at[1]][g.at[0]]==40)),'a girl stands in each shop');
ok(await E(()=>__T.ROOMS.poultry.kp.n=='Abu Ali'&&!__T.ROOMS.poultry.kp.o.f),'Abu Ali is a man');
ok(await E(()=>!document.documentElement.innerHTML.includes('Umm Ali is')&&!__T.ROOMS.poultry.kp.gt.includes('her')),'no Umm Ali left');
await room('store',10,4,Math.PI);await act();t=await box();ok(t.includes('<h2>Noura</h2>')||t.startsWith('Noura'),'talk to Noura: '+t.slice(0,60));
ok(await E(()=>__T.fr('g:store').p)==1,'girl talk +1');ok(t.includes('At 3 ♥ something special'),'next moment hint');
await E(()=>{_farm.S.bag.d_cak=2});await click('[data-x=gift]');t=await box();ok(t.includes('A gift for Noura'),'gift list for Noura');await click('[data-gift=d_cak]');
ok(await E(()=>__T.fr('g:store').p)==6,'loved gift +5');ok((await box()).includes('favourite'),'her love reply');await click('[data-x=close]');
await E(()=>{const f=__T.fr('g:store');f.p=30;f.t=-1});await act();t=await box();ok(t.includes('cardamom')&&await E(()=>document.querySelectorAll('#box [data-ev]').length==2),'3 hearts: her first moment');
await click('[data-ev="2"]');ok(await E(()=>__T.fr('g:store').r)==1&&await E(()=>__T.fr('g:store').p)==36,'good answer +5');ok((await box()).includes('save you some'),'her answer');await click('[data-x=close]');
await act();ok(!(await box()).includes('data-ev'),'no moment twice');await click('[data-x=close]');
await E(()=>{const f=__T.fr('g:store');f.p=60;f.t=-1});await act();await click('[data-ev="3"]');ok(await E(()=>__T.fr('g:store').p)==62,'other answer +1');await click('[data-x=close]');
await E(()=>{const f=__T.fr('g:store');f.p=99;f.t=-1});await act();ok((await box()).includes('Baba wants me'),'8 hearts: third moment');await click('[data-ev="2"]');await click('[data-x=close]');
await act();t=await box();ok(await E(()=>document.querySelector('#box [data-x=propose]')?.disabled)===true,'propose shown but locked');ok(t.includes('gold ring')&&t.includes('bedroom'),'needs ring and bedroom');
await E(()=>__T.shop());t=await box();ok(t.includes('Gold ring'),'ring at Abu Salem');const m1=await E(()=>_farm.S.money);await click('[data-ring="1"]');
ok(await E(()=>_farm.S.kit.ring)==1&&await E(()=>_farm.S.money)==m1-4500,'bought ring (friend price $4,500)');
await E(()=>{_farm.S.up.house=2;__T.buildRoom('house')});await E(()=>__close());await act();
ok(await E(()=>document.querySelector('#box [data-x=propose]')?.disabled)===false,'propose open');await click('[data-x=propose]');t=await box();
ok(t.includes('Mabrook')&&await E(()=>_farm.S.wed)=='store'&&!await E(()=>_farm.S.kit.ring),'married Noura, ring used');
ok(await E(()=>!__T.ROOMS.store.gl&&__T.ROOMS.store.g[3][10]==0&&__T.ROOMS.house.gl&&__T.ROOMS.house.g[3][14]==40),'Noura moved to the house');
await E(()=>__T.shop());ok(!(await box()).includes('Gold ring'),'no ring after the wedding');
await room('house',14,4,Math.PI);const lq2=await E(()=>_farm.S.bag.d_luq||0);await act();t=await box();ok(t.includes('made you')&&await E(()=>_farm.S.bag.d_luq)==lq2+1,'wife cooks: '+t.slice(0,80));
await click('[data-x=close]');await act();ok(!(await box()).includes('made you')&&await E(()=>_farm.S.bag.d_luq)==lq2+1,'one dish a day');
await E(()=>{const f=__T.fr('g:poultry');f.p=100;f.r=3;f.t=-1;_farm.S.kit.ring=1});await room('poultry',3,4,Math.PI);await act();t=await box();
ok(t.includes('Shahad')&&!t.includes('data-x="propose"'),'no proposing once married');ok(await E(()=>__T.ROOMS.poultry.gl&&__T.ROOMS.poultry.g[3][3]==40),'Shahad in the poultry shop');
await E(()=>{__close();__T.heartsLog()});t=await box();ok(t.startsWith('Friendship')&&t.includes('your wife')&&['Noura','Shahad','Hessa','Dana'].every(n=>t.includes(n)),'hearts: marriage list');
await E(()=>{__close();__T.sleep(false)});t=await box();ok(t.includes('Noura has breakfast ready'),'morning with the wife');
await E(()=>__close());await p.reload();await p.waitForFunction(()=>window._farm,null,{timeout:90000});await W(1500);
ok(await E(()=>_farm.S.wed=='store'&&!!__T.ROOMS.house.gl&&!__T.ROOMS.store.gl),'married after reload');
await E(()=>{delete _farm.S.n72;delete _farm.S.n70;localStorage.setItem('oasis-farm-3d',JSON.stringify(_farm.S))});await p.reload();await p.waitForFunction(()=>window._farm,null,{timeout:90000});await W(1500);
ok(!(await box()).includes("shopkeepers' daughters")&&await E(()=>_farm.S.wed=='store'),'old news gone, an old save still loads');

// v75: bigger market and beach
await E(()=>{__close();_farm.S.in=null});
ok(await E(()=>__T.T.length)==16&&await E(()=>__T.BE[0].length)==34,'market 16 rows, beach 34 columns (24 sand, 10 sea; v94)');
ok(await E(()=>[[14,-7],[34,-7],[4,-9],[18,-3]].every(([x,y])=>__T.tileAt(x,y)==26)),'fountain, dallah and palms are solid');
ok(await E(()=>[8,16,30,36].every((x,i)=>__T.tileAt(x-2,-13)==30+i&&__T.tileAt(x+2,-15)==30+i&&__T.tileAt(x-3,-13)==29)),'5-wide shops and their boards');
await E(()=>{const S=_farm.S;S.min=660;S.dn=8;S.wx='sun'});await at(36,-12.1,Math.PI);await act();ok(await E(()=>_farm.S.in)=='build','enter Bu Nasser from the street');
await E(()=>{__close();const S=_farm.S;S.p={x:__T.ROOMS.build.ox+6,y:__T.ROOMS.build.oz+7.4,a:0}});await W(900);await p.keyboard.down('ArrowDown');await W(1500);await p.keyboard.up('ArrowDown');
ok(await E(()=>!_farm.S.in&&Math.abs(_farm.S.p.y-(-11.6))<1),'leave onto the street y='+await E(()=>_farm.S.p.y));
await at(24,-1,Math.PI);await p.keyboard.down('ArrowUp');await W(8000);await p.keyboard.up('ArrowUp');ok(await E(()=>_farm.S.p.y)<-6,'walk up the plaza path y='+await E(()=>_farm.S.p.y));
// v75: the cow pasture joins the barn
await E(()=>{__close();_farm.S.in=null});
ok(await E(()=>__T.tileAt(30,15)==6&&__T.tileAt(29,15)==28&&__T.tileAt(27,18)==26&&__T.tileAt(31,15)==26&&__T.tileAt(30,18)==0&&__T.tileAt(28,21)==0&&__T.tileAt(26,21)==6),'pasture: gate, sign, fence, open grass');
await at(30,13,0);await p.keyboard.down('ArrowDown');await W(5000);await p.keyboard.up('ArrowDown');ok(await E(()=>_farm.S.p.y)>16,'walk through the gate into the pasture y='+await E(()=>_farm.S.p.y));
await E(()=>{const S=_farm.S;S.lv=1;S.pp={'28,17':6,'5,22':6};S.seeds.palm=0;localStorage.setItem('oasis-farm-3d',JSON.stringify(S))});await p.reload();await p.waitForFunction(()=>window._farm,null,{timeout:90000});await W(1500);
ok(await E(()=>{const S=_farm.S;return S.lv==2&&!S.pp['28,17']&&S.seeds.palm>=1}),'old palm on the new pasture goes back to the bag '+await E(()=>JSON.stringify([_farm.S.lv,_farm.S.pp,_farm.S.seeds.palm])));
// v75: the coop on the north wall, the hen yard right under it
await E(()=>{__close();_farm.S.in=null});
ok(await E(()=>__T.tileAt(33,2)==18&&__T.tileAt(31,2)==6&&__T.tileAt(31,7)==6&&__T.tileAt(31,6)==28&&__T.tileAt(31,4)==26&&__T.tileAt(35,9)==26&&__T.tileAt(33,7)==0&&__T.tileAt(30,3)==6&&__T.ROOMS.coop.exit.y==2),'hen yard: coop, door path, gate, sign, fence');
await E(()=>{const S=_farm.S;S.min=660;S.wx='sun'});await at(31,2,Math.PI/2);await act();ok(await E(()=>_farm.S.in)=='coop','enter the coop from its new door');await E(()=>{__close();_farm.S.in=null});
await at(30,7,Math.PI/2);await p.keyboard.down('ArrowRight');await W(4000);await p.keyboard.up('ArrowRight');ok(await E(()=>_farm.S.p.x)>32,'walk through the gate into the hen yard x='+await E(()=>_farm.S.p.x));
console.log('errors',errs);console.log(fails?'FAILS '+fails:'ALL PASS');await b.close()})();
