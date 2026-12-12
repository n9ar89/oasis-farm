// v91 the cave (v92: finds held up, dug tiles look tilled; v93: digging shows no notices; v95: a find is held up 1 s): going in, digging, stairs, saved floors, finds by depth, ore for upgrades, the floor-10 lake and its fish, quest 18
const {chromium}=require('playwright');
(async()=>{const b=await chromium.launch({args:['--use-angle=swiftshader','--enable-unsafe-swiftshader']});
const p=await b.newPage({viewport:{width:896,height:414}});const errs=[];p.on('pageerror',e=>errs.push(e.message));
await p.goto('file://'+process.argv[2]);await p.waitForFunction(()=>window._farm,null,{timeout:120000});await p.waitForTimeout(1000);
let bad=0;const ok=(c,m)=>{if(!c)bad++;console.log(c?'PASS':'FAIL',m)};
const toast=()=>p.evaluate(()=>document.getElementById('toast').textContent),hush=()=>p.evaluate(()=>{document.getElementById('toast').textContent=''});
// stand so the tile (x,y) is the one in front (facing up), then press A with fixed random numbers
const face=async(x,y)=>{await p.evaluate(([x,y])=>{const S=_farm.S;S.p.x=x;S.p.y=y+1;S.p.a=Math.PI},[x,y]);await p.waitForTimeout(300)};
const act=async(seq=[])=>{await p.evaluate(seq=>{const R0=Math.random,s=seq.slice();Math.random=()=>s.length?s.shift():R0();try{_farm.act()}finally{Math.random=R0}},seq);await p.waitForTimeout(900)};
const cv=()=>p.evaluate(()=>JSON.parse(JSON.stringify(__T.cv())));

// the mouth on the beach: with no saved floor you go straight to floor 1
await p.evaluate(()=>{const S=_farm.S;__close();S.in=null;S.min=600;S.dn=24;S.tool='hoe';S.energy=S.maxE;S.fr.build={p:0,t:-1,g:-1,r:0}});
ok(await p.evaluate(()=>__T.tileAt(45,2))==35,'cave mouth tile at (45,2)');
await face(45,2);await act();
const in1=await p.evaluate(()=>[_farm.S.in,__T.cv().f,document.getElementById('floor').hidden,document.getElementById('floor').textContent]);
ok(in1[0]=='cave'&&in1[1]==1,'facing the mouth goes to floor 1: '+in1);
ok(!in1[2]&&/floor 1 of 20/.test(in1[3]),'floor badge shows: '+in1[3]);
ok(await p.evaluate(()=>__T.ROOMS.cave.G.visible),'cave drawn while inside');
const[ox,oz]=await p.evaluate(()=>[__T.ROOMS.cave.ox,__T.ROOMS.cave.oz]);
ok(await p.evaluate(([ox,oz])=>{let n=0;for(let j=1;j<8;j++)for(let i=1;i<12;i++)n+=__T.tileAt(ox+i,oz+j)!=0;return n},[ox,oz])==0,'floor 1 is empty: no stones to walk round');

// digging: needs the hoe, costs 2 energy, one dig per tile
await p.evaluate(()=>{_farm.S.tool='can'});await face(ox+3,oz+5);await act();
ok(/hoe/.test(await toast())&&(await cv()).dug.length==0,'no hoe: told to take it out, nothing dug');
await p.evaluate(()=>{_farm.S.tool='hoe';_farm.S.energy=50});await hush();await act([.9,.2]);
let c=await cv();ok(c.dug.length==1&&c.n==1&&await p.evaluate(()=>_farm.S.energy)==48&&await toast()=='','a dig: 2 energy, nothing found, no notice');
ok(await p.evaluate(()=>!(_farm.anim&&_farm.anim.k=='show')),'nothing found: no pose');
await act([.9,.2]);ok(await toast()==''&&(await cv()).dug.length==1&&await p.evaluate(()=>_farm.S.energy)==48,'same tile twice: nothing happens, no notice');
await face(ox+3,oz);await act();ok(await toast()=='','the wall: nothing happens, no notice');
await face(ox+4,oz+5);const cu=await p.evaluate(()=>_farm.S.bag.o_cu||0);await act([.9,.6,.1]);
ok(await p.evaluate(()=>_farm.S.bag.o_cu||0)==cu+1&&await toast()=='','ore found goes to the bag, no notice: '+await toast());
const shown=await p.evaluate(()=>[_farm.anim&&_farm.anim.k,__R.scene.children.some(o=>o.isSprite&&o.visible),_farm.anim&&_farm.anim.d]);
ok(shown[0]=='show'&&shown[1],'a find is held up over the head: '+shown);ok(shown[2]==1,'for 1 s (v95, a fish keeps 1.5 s): '+shown[2]);
await p.waitForFunction(()=>!_farm.anim,null,{timeout:30000});await p.waitForTimeout(200);
ok(!(await p.evaluate(()=>__R.scene.children.some(o=>o.isSprite&&o.visible))),'and it is gone when the pose ends');
ok(await p.evaluate(([x,z])=>__T.ROOMS.cave.G.children.filter(m=>m.position.x==x&&Math.abs(m.position.z-z)<.35&&m.geometry&&m.geometry.parameters&&m.geometry.parameters.width==.9).length,[ox+4,oz+5])==3,'a dug tile looks like a tilled plot (3 ridges)');
// the 12th dig on a floor always shows the stairs
await p.evaluate(()=>{__T.cv().n=11});await face(ox+5,oz+5);await act([.99,.99,.99]);
c=await cv();ok(c.x&&c.x[0]==5&&c.x[1]==5&&await toast()=='','12th dig: stairs found, no notice '+JSON.stringify(c.x));
ok(await p.evaluate(([ox,oz])=>__T.tileAt(ox+5,oz+5),[ox,oz])==42,'stairs tile is 42');
await face(ox+5,oz+5);await act();c=await cv();
ok(c.f==2&&c.dug.length==0&&!c.x&&await p.evaluate(()=>_farm.S.st.deep)>=2&&await toast()=='','stairs take you down to floor 2, a fresh floor, no notice');

// what each depth can give
const finds=await p.evaluate(()=>{const o={};for(const f of[1,20]){const s=new Set();for(let i=0;i<20000;i++)s.add(__T.caveFind(f));o[f]=[...s].map(String).sort()}return o});
ok(JSON.stringify(finds[1])==JSON.stringify(['null','o_cu','r_sh']),'floor 1 finds: copper and fossil shells only: '+finds[1]);
ok(['o_au','g_js','r_sl','r_cn'].every(k=>finds[20].includes(k)),'floor 20 finds include gold ore, red jasper, the seal and old coins: '+finds[20]);

// floor 5 is saved and pays quest 18 ($2,000)
const q=await p.evaluate(()=>{const S=_farm.S;S.q=17;const m=S.money;__T.goFloor(5);const o=[S.q,S.money-m,__T.cv().b,JSON.parse(localStorage.getItem('oasis-farm-3d')).cv.b];__close();return o});
ok(q[0]==18&&q[1]==2000,'reaching floor 5 finishes quest 18 for $2,000: '+q);
ok(q[2]==5&&q[3]==5,'floor 5 saved, and kept in the save: '+q);
const pick=await p.evaluate(()=>{_farm.S.in=null;__T.caveIn();const f=[...document.querySelectorAll('#box [data-cf]')].map(b=>b.dataset.cf);document.querySelector('#box [data-cf="5"]').click();return [f.join(','),_farm.S.in,__T.cv().f]});
ok(pick[0]=='1,5'&&pick[1]=='cave'&&pick[2]==5,'the mouth offers floors 1 and 5, and floor 5 works: '+pick);

// floor 10: a lake to drink from once a day and to fish in
await hush();await p.evaluate(()=>{__T.cv().b=10;__T.goFloor(10);__close()});ok(/lake/.test(await toast()),'floor 10 still tells you about the lake');
ok(await p.evaluate(([ox,oz])=>{let n=0;for(let j=0;j<9;j++)for(let i=0;i<13;i++)n+=__T.tileAt(ox+i,oz+j)==43;return n},[ox,oz])==34,'floor 10 has a 34-tile lake');
await p.evaluate(()=>{const S=_farm.S;S.tool='hoe';S.energy=10});await face(ox+6,oz+4);await act();
const dr=await p.evaluate(()=>[_farm.S.energy,__T.cv().sp==_farm.S.dn]);await act();
ok(dr[0]==30&&dr[1]&&await p.evaluate(()=>_farm.S.energy)==30&&/tomorrow/.test(await toast()),'drink: +20 energy once a day '+dr);
await p.evaluate(()=>{const S=_farm.S;S.kit.rod=1;S.tool='rod';S.energy=50;__T.setTool()});await act();
ok(await p.evaluate(()=>!!__T.fishing),'with the rod: you cast into the lake');
await act();await p.waitForTimeout(800);
const lr=await p.evaluate(()=>{const S=_farm.S,R0=Math.random,o={};S.kit.rod=1;Math.random=()=>.01;o.basic=__T.lakeRoll();S.kit.rod=2;o.strong=__T.lakeRoll();Math.random=R0;
 const n={};S.kit.rod=1;for(let i=0;i<5000;i++){const k=__T.lakeRoll();n[k]=(n[k]||0)+1}o.n=n;return o});
ok(lr.basic=='f_cv'&&lr.strong=='f_kg','the lake king needs the strong rod: '+lr.basic+' / '+lr.strong);
ok(!lr.n.f_kg&&lr.n.fishX>500&&lr.n.fishX<1000&&lr.n.f_cv>250&&lr.n.f_cv<550,'basic rod: no king, ~15% giants, ~8% cave fish '+JSON.stringify(lr.n));

// upgrades: money and one ore from the cave
const up=await p.evaluate(()=>{const S=_farm.S;S.in=null;S.min=600;S.dn=24;S.money=5000;S.up.hl=0;S.bag={};__close();__T.keeper('build');document.querySelector('#box [data-x=tools]').click();
 const off=document.querySelector('#box [data-upg=hoe]').disabled;__close();S.bag={o_cu:1};__T.keeper('build');document.querySelector('#box [data-x=tools]').click();const on=!document.querySelector('#box [data-upg=hoe]').disabled;
 document.querySelector('#box [data-upg=hoe]').click();const o=[off,on,S.up.hl,S.bag.o_cu||0,S.money];__close();return o});
ok(up[0]&&up[1]&&up[2]==1&&up[3]==0&&up[4]==4000,'hoe upgrade: locked without copper ore, then costs $1,000 and 1 ore: '+up);
await p.waitForTimeout(300);
ok(!(await p.evaluate(()=>__T.ROOMS.cave.G.visible))&&await p.evaluate(()=>document.getElementById('floor').hidden),'outside: the cave and its badge are hidden');
console.log('errors',errs);console.log(bad||errs.length?'FAILS':'ALL PASS');await b.close()})();
