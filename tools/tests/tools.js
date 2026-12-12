// v98 tool upgrades as in Back to Nature: copper, silver, gold, platinum ($1000-5000 and an ore), experience (0.5% a use, 100% a level, levels can be skipped),
// 3 days with Bu Nasser, charging by holding A (hoe: a line of 1/2/3/4/6 plots; can: 1, 1x3, 2x3, 3x3, 5x3; energy 2/4/5/7/9), the can holds 100, old saves
const {chromium}=require('playwright');
(async()=>{const b=await chromium.launch({args:['--use-angle=swiftshader','--enable-unsafe-swiftshader']});
const p=await b.newPage({viewport:{width:896,height:414}});const errs=[];p.on('pageerror',e=>errs.push(e.message));
await p.goto('file://'+process.argv[2]);await p.waitForFunction(()=>window._farm,null,{timeout:120000});await p.waitForTimeout(1000);
let bad=0;const ok=(c,m)=>{if(!c)bad++;console.log(c?'PASS':'FAIL',m)};
const E=(f,a)=>p.evaluate(f,a),W=ms=>p.waitForTimeout(ms);
const box=()=>E(()=>document.getElementById('dlg').hidden?'':document.getElementById('box').innerText),toast=()=>E(()=>document.getElementById('toast').textContent);
// stand on (x,y) facing a (0 = down): the plot ahead is the next one that way
const stand=async(x,y,a=0)=>{await p.waitForFunction(()=>!_farm.anim,null,{timeout:30000});await E(([x,y,a])=>{const S=_farm.S;S.in=null;S.p={x,y,a}},[x,y,a]);await W(300)};
const use=async lv=>{await p.waitForFunction(()=>!_farm.anim,null,{timeout:30000});await E(l=>_farm.act(l),lv);await W(800)};
const T=(ks,f)=>E(([ks,f])=>ks.every(([x,y])=>{const g=_farm.S.F[x+','+y];return f=='t'?g&&g.t:f=='w'?g&&g.w:!(g&&g.t)}),[ks,f]);
const col=(x,y,n)=>Array.from({length:n},(_,i)=>[x,y+i]);
const en=()=>E(()=>_farm.S.energy);
const tools=async()=>{await E(()=>{__close();__T.tools()});await W(200)};
const btn=(k,l)=>E(([k,l])=>{const b=document.querySelector(`#box [data-upg="${k}"]${l?`[data-l="${l}"]`:''}`);return b?(b.disabled?'off':'on'):'none'},[k,l]);
const click=async s=>{await E(s=>document.querySelector('#box '+s).click(),s);await W(300)};

await E(()=>{__close();const S=_farm.S;S.min=600;S.dn=1;S.wx='sun';S.money=20000;S.energy=S.maxE=200;S.bag={};S.tool='can';_farm.setTool();for(const k in S.F)if(S.F[k].d){delete S.F[k];_farm.rebuild(k)}}); // v99: a clean field for these checks (wood.js covers the debris)
ok(JSON.stringify(await E(()=>_farm.S.xp))=='{"hoe":0,"can":0,"axe":0,"sickle":0}','a new game: no tool experience');
await stand(5,21);await use(0);ok(await E(()=>_farm.S.water)==100,'the can holds 100 water');

// a plain hoe: one plot, 2 energy, +0.5% experience; it cannot charge
await E(()=>{_farm.S.tool='hoe';_farm.setTool()});await stand(8,6);let e=await en();await use(0);
ok(await T([[8,7]],'t')&&await en()==e-2&&await E(()=>_farm.S.xp.hoe)==.5,'plain hoe: 1 plot, 2 energy, +0.5% experience');
await stand(9,6);e=await en();await use(3);ok(await T([[9,7]],'t')&&await T([[9,8]],'-')&&await en()==e-2,'plain hoe cannot reach further');
await p.keyboard.down('Space');ok(await E(()=>!__T.charge),'plain hoe: A does not charge');await p.keyboard.up('Space');

// upgrades: experience first, then 3 days with Bu Nasser
await E(()=>{_farm.S.bag={o_cu:1,o_au:1}});await tools();
ok(await btn('hoe',1)=='off'&&/needs 100% experience and copper ore/.test(await box()),'copper hoe locked under 100% experience');
await E(()=>{_farm.S.xp.hoe=100});await tools();ok(await btn('hoe',1)=='on','100% experience, copper ore and $1000: copper hoe');
await click('[data-upg=hoe]');
let s=await E(()=>{const S=_farm.S;return{m:S.money,o:S.bag.o_cu|0,f:S.fix,hl:S.up.hl,t:S.tool,inv:__T.inv().map(t=>t.k)}});
ok(s.m==19000&&s.o==0&&s.f.k=='hoe'&&s.f.l==1&&s.f.d==4&&s.hl==0,'paid $1000 and the ore; the hoe stays 3 days');
ok(s.t==null&&!s.inv.includes('hoe'),'the hoe is gone from your hands and bag meanwhile');
ok(/ready in 3 days/.test(await box())&&await btn('get')=='off','Bu Nasser: ready in 3 days');
await E(()=>{_farm.S.xp.can=300});await tools();ok(await btn('can',1)=='off'&&await btn('can',3)=='off','one tool at a time');
await E(()=>{_farm.S.dn=3});await tools();ok(await btn('get')=='off','not ready after 2 days');
await E(()=>{_farm.S.dn=4});await tools();ok(await btn('get')=='on','ready on the third day');await click('[data-upg=get]');
s=await E(()=>{const S=_farm.S;return{f:S.fix,hl:S.up.hl,t:S.tool}});ok(s.f==null&&s.hl==1&&s.t=='hoe'&&/copper hoe/.test(await toast()),'collected: a copper hoe in hand');
// skipping levels: 300% lets the can go straight to gold, with gold ore
await tools();ok(await btn('can',1)=='off'&&await btn('can',2)=='off'&&await btn('can',3)=='on','300%: copper, silver and gold offered; only gold has its ore');
await click('[data-upg=can][data-l="3"]');s=await E(()=>({m:_farm.S.money,f:_farm.S.fix}));ok(s.m==16000&&s.f.k=='can'&&s.f.l==3,'gold can straight away for $3000');
await E(()=>{_farm.S.dn=7});await tools();await click('[data-upg=get]');ok(await E(()=>_farm.S.up.cl==3&&_farm.S.water==100&&_farm.S.tool=='can'),'collected: a gold can, full');
await E(()=>{_farm.S.up.hl=4});await tools();ok(await btn('hoe')=='none'&&/Max/.test(await box()),'platinum is the last level');await E(()=>__close());

// charged uses: the hoe in a line ahead, the can 3 deep and wider; energy 2/4/5/7/9
await E(()=>{_farm.S.tool='hoe';_farm.setTool()});
for(const[hl,x,lv,n,c]of[[1,10,1,2,4],[3,11,3,4,7],[3,12,9,4,7],[4,13,4,6,9]]){await E(h=>{_farm.S.up.hl=h},hl);await stand(x,6);e=await en();await use(lv);
 ok(await T(col(x,7,n),'t')&&await T([[x,7+n]],'-')&&await en()==e-c,`hoe level ${hl}, charge ${lv}: ${n} plots ahead, ${c} energy`)}
await stand(14,14,Math.PI/2);await use(4);ok(await T([15,16,17,18,19,20].map(x=>[x,14]),'t')&&await T([[21,14]],'-'),'facing right: 6 plots to the right');
await E(()=>{const S=_farm.S;for(let x=15;x<=21;x++)for(let y=16;y<=18;y++)S.F[x+','+y]={t:true,w:false,c:null};S.tool='can';S.water=100;_farm.setTool()});
const blk=(x0,x1)=>{const o=[];for(let x=x0;x<=x1;x++)for(let y=16;y<=18;y++)o.push([x,y]);return o};
for(const[cl,lv,x0,x1,c]of[[2,2,18,19,5],[3,3,17,19,7],[4,4,16,20,9]]){await E(()=>{for(const k in _farm.S.F)_farm.S.F[k].w=false});await E(c=>{_farm.S.up.cl=c},cl);await stand(18,15);e=await en();const w0=await E(()=>_farm.S.water);await use(lv);
 const n=(x1-x0+1)*3;ok(await T(blk(x0,x1),'w')&&await E(()=>Object.values(_farm.S.F).filter(g=>g.w).length)==n&&await en()==e-c&&await E(()=>_farm.S.water)==w0-n,`can level ${cl}: ${n} plots, ${c} energy, ${n} water`)}

// holding A on the keyboard: the white squares grow, you cannot walk, letting go uses that level
await E(()=>{const S=_farm.S;S.tool='hoe';S.up.hl=3;_farm.setTool();document.activeElement.blur()});await stand(22,6);const t0=await E(()=>_farm.S.st.tilled|0);
await p.keyboard.down('Space');await p.waitForFunction(()=>__T.charge&&__T.charge.t>=1,null,{timeout:20000});
const g=await E(()=>{const l=Math.min(3,Math.floor(__T.charge.t/.45));return{l,m:__T.marks.filter(m=>m.visible).length}});ok(g.l>=2&&g.m==[1,2,3,4][g.l]-1,'charging: the white squares cover the plots ahead '+JSON.stringify(g));
const x0=await E(()=>_farm.S.p.x);await p.keyboard.down('ArrowRight');await W(500);await p.keyboard.up('ArrowRight');ok(await E(()=>_farm.S.p.x)==x0,'no walking while charging');
await p.keyboard.up('Space');await W(900);const dt=await E(t=>(_farm.S.st.tilled|0)-t,t0);ok(dt>=3&&dt<=4&&await E(()=>!__T.charge&&__T.marks.every(m=>!m.visible)),'letting go tills '+dt+' plots, the squares go');
await stand(23,6);await p.keyboard.press('Space');await W(900);ok(await T([[23,7]],'t')&&await T([[23,8]],'-'),'a quick tap: one plot');
// the touch A button: down on it, up anywhere
await stand(24,6);await E(()=>document.getElementById('act').dispatchEvent(new PointerEvent('pointerdown',{pointerId:7,bubbles:true})));ok(await E(()=>!!__T.charge),'touch A held: charging');
await p.waitForFunction(()=>__T.charge&&__T.charge.t>=.5,null,{timeout:20000});await E(()=>dispatchEvent(new PointerEvent('pointerup',{pointerId:7})));await W(900);
ok(await T(col(24,7,2),'t')&&await E(()=>!__T.charge),'touch A let go off the button: at least 2 plots');
// with the can at the falaj, A is not a charge: it fills at once
await E(()=>{const S=_farm.S;S.tool='can';S.water=0;_farm.setTool()});await stand(5,21);await p.keyboard.down('Space');await W(200);ok(await E(()=>!__T.charge&&_farm.S.water==100),'at the falaj A fills the can at once');await p.keyboard.up('Space');

// digging in the cave is hoe work too
await E(()=>{const S=_farm.S;S.tool='hoe';S.xp.hoe=10;__T.goFloor(2);const R=__T.ROOMS.cave;S.p={x:R.ox+7,y:R.oz+6,a:Math.PI}});await W(300);await use(0);ok(await E(()=>_farm.S.xp.hoe)==10.5,'a cave dig: +0.5% hoe experience');
await E(()=>{_farm.S.xp.hoe=399.8});await E(()=>{const R=__T.ROOMS.cave;_farm.S.p={x:R.ox+8,y:R.oz+6,a:Math.PI}});await W(300);await use(0);ok(await E(()=>_farm.S.xp.hoe)==400,'experience stops at 400%');

// Bu Nasser's 10-heart present: a free hoe level up to platinum, money while he has the hoe
ok(await E(()=>{const S=_farm.S,g=__T.ROOMS.build.kp.gf;S.fix=null;S.up.hl=3;g();const a=S.up.hl;S.up.hl=2;S.fix={k:'hoe',l:3,d:S.dn+3};const m=S.money;g();const o=a==4&&S.up.hl==2&&S.money==m+3000;S.fix=null;return o}),'the free hoe present reaches platinum, money while the hoe is away');
// old saves: bronze/steel/gold become copper/silver/gold with the experience their level needs
await E(()=>{const S=JSON.parse(JSON.stringify(_farm.S));delete S.xp;delete S.fix;S.in=null;S.up.hl=2;S.up.cl=3;S.tool='hoe';localStorage.setItem('oasis-farm-3d',JSON.stringify(S))});
await p.reload();await p.waitForFunction(()=>window._farm,null,{timeout:120000});await W(800);
ok(JSON.stringify(await E(()=>[_farm.S.xp.hoe,_farm.S.xp.can]))=='[200,300]'&&/Silver hoe/.test(await E(()=>document.getElementById('hand').innerText)),'old save: a silver hoe with 200%, a gold can with 300%');

console.log('errors',errs);console.log(bad||errs.length?'FAILS':'ALL PASS');await b.close()})();
