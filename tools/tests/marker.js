// v87: the white tile marker shows only on the field
const {chromium}=require('playwright');
(async()=>{const b=await chromium.launch({args:['--use-angle=swiftshader','--enable-unsafe-swiftshader']});
const p=await b.newPage({viewport:{width:414,height:896},deviceScaleFactor:2,hasTouch:true,isMobile:true});const errs=[];p.on('pageerror',e=>errs.push(e.message));
await p.goto('file://'+process.argv[2]);await p.waitForFunction(()=>window._farm,null,{timeout:120000});await p.waitForTimeout(1500);
let bad=0;const ok=(c,m)=>{if(!c)bad++;console.log(c?'PASS':'FAIL',m)};
const vis=()=>p.evaluate(()=>__R.scene.children.find(c=>c.isLineSegments&&c.material.color.getHex()==0xffffff).visible);
const go=async(inn,x,y,a)=>{await p.evaluate(([inn,x,y,a])=>{__close();const S=_farm.S;S.in=inn;S.p=inn?Object.assign({},__T.ROOMS[inn].exit,{a}):{x,y,a};if(inn){S.p.y-=1.5}__T.snap()},[inn,x,y,a]);await p.waitForTimeout(600)};
await go('house',0,0,0);ok(!await vis(),'house: no marker');
await go(null,12,8,0);ok(await vis(),'field: marker on');
await go(null,12,3,Math.PI);ok(!await vis(),'path above the field (facing away): no marker');
await go(null,24,-6,0);ok(!await vis(),'market: no marker');
await go(null,45,10,Math.PI/2);ok(!await vis(),'beach: no marker');
await go(null,7,10,-Math.PI/2);ok(!await vis(),'facing off the field edge: no marker');
console.log('errors',errs);console.log(bad||errs.length?'FAILS':'ALL PASS');await b.close()})();
