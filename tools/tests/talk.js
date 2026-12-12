// v90 talk and menus: greeting by name and hearts, weather/time lines, gift points and memory, bag sections, quest bars, controls, phone layout
const {chromium}=require('playwright');
(async()=>{const b=await chromium.launch({args:['--use-angle=swiftshader','--enable-unsafe-swiftshader']});
const p=await b.newPage({viewport:{width:896,height:414}});const errs=[];p.on('pageerror',e=>errs.push(e.message));
await p.goto('file://'+process.argv[2]);await p.waitForFunction(()=>window._farm,null,{timeout:120000});await p.waitForTimeout(1000);
let bad=0;const ok=(c,m)=>{if(!c)bad++;console.log(c?'PASS':'FAIL',m)};
const box=()=>p.evaluate(()=>document.getElementById('box').innerText);
// greeting: first talk of the day only, warmer with the hearts
const talk=pts=>p.evaluate(pts=>{const S=_farm.S;__close();S.nm='Sam';S.wx='sun';S.season=0;S.min=780;S.fr.store={p:pts,t:-1,g:-1,r:pts>=60?2:pts>=30?1:0};__T.keeper('store');return document.querySelector('#box p:not(.fh)').innerText},pts);
ok((await talk(5)).startsWith('“Welcome, Sam.'),'under 3 hearts: polite greeting with the name');
ok((await talk(45)).startsWith('“Hey Sam!'),'3 to 6 hearts: friendly greeting');
ok((await talk(75)).startsWith('“Sam! So good to see you.'),'7 hearts and up: close greeting');
const again=await p.evaluate(()=>{__close();__T.keeper('store');return document.querySelector('#box p:not(.fh)').innerText});
ok(!/Welcome|Hey Sam|So good/.test(again),'no greeting on the second talk of the day: '+again);
const head=await p.evaluate(()=>{const h=document.querySelector('#box h2.who');return h&&[h.dataset.i,h.style.getPropertyValue('--t'),h.innerText]});
ok(head&&head[0]=='S'&&head[1]=='#fff'&&head[2]=='Abu Salem','header initial S on a dark colour, white letter: '+head);
const girlHead=await p.evaluate(()=>{__close();__T.keeper('g:store');const h=document.querySelector('#box h2.who');return [h.dataset.i,h.style.getPropertyValue('--t')]});
ok(girlHead[0]=='N'&&girlHead[1]=='#2b1a0c','Noura: initial N, dark letter on her light colour '+girlHead);
// context lines (the usual line and the lines that fit now take turns by day number): rain before noon gives the rain line on some days and the usual line on others
const ctx=await p.evaluate(()=>{const S=_farm.S,o=[];for(const dn of[24,26]){__close();S.dn=dn;S.wx='rain';S.min=600;S.fr.store.t=S.dn;__T.keeper('store');o.push(document.querySelector('#box p:not(.fh)').innerText)}S.wx='sun';return o});
ok(ctx[0].includes('Rain is a blessing')&&!ctx[1].includes('Rain is')&&!ctx[1].includes('first customer'),'rain line on day 24, usual line on day 26: '+ctx.join(' | '));
const hot=await p.evaluate(()=>{const S=_farm.S;__close();S.dn=26;S.season=1;S.wx='sun';S.min=780;S.fr.store.t=S.dn;__T.keeper('store');S.season=0;return document.querySelector('#box p:not(.fh)').innerText});
ok(hot.includes('This heat melts iron'),'hot summer line: '+hot);
// gifts: points shown, liked gifts remembered, plain gifts not
const g=await p.evaluate(()=>{const S=_farm.S;__close();S.dn=30;S.bag={tom:2,eggs:1};S.fr.store={p:12,t:30,g:-1,r:1};__T.keeper('store');document.querySelector('#box [data-x=gift]').click();document.querySelector('#box [data-gift=tom]').click();
 return {t:document.getElementById('box').innerText,k:S.fr.store.k,p:S.fr.store.p,bar:document.querySelector('#box .fh+.qbar i').style.width}});
ok(/A gift they like · friendship \+3/.test(g.t)&&g.p==15&&g.bar=='50%','liked gift: +3 shown, bar 5 of 10: '+[g.p,g.bar]);
ok(JSON.stringify(g.k)=='["tom"]','tomato remembered');
const plain=await p.evaluate(()=>{const S=_farm.S;__close();S.fr.poultry={p:0,t:30,g:-1,r:0};__T.keeper('poultry');document.querySelector('#box [data-x=gift]').click();document.querySelector('#box [data-gift=tom]').click();return [document.getElementById('box').innerText,S.fr.poultry.k]});
ok(/A kind gift · friendship \+1/.test(plain[0])&&!plain[1],'plain gift: +1, not remembered');
const list=await p.evaluate(()=>{__close();__T.heartsLog();return document.getElementById('box').innerText});
ok(list.includes('Likes: Tomato'),'Friendship list: Likes: Tomato under Abu Salem');
const mark=await p.evaluate(()=>{const S=_farm.S;__close();S.dn=31;S.bag={tom:1,eggs:1};__T.keeper('store');document.querySelector('#box [data-x=gift]').click();return [!!document.querySelector('#box [data-gift=tom] .lk'),!!document.querySelector('#box [data-gift=eggs] .lk')]});
ok(mark.join()=='true,false','gift list marks the tomato with ♥, not the eggs');
// bag: four sections, a sell price under harvest and dishes
const bag=await p.evaluate(()=>{const S=_farm.S;__close();S.bag={tom:3,d_sal:1};S.seeds.tur=2;document.getElementById('bagBtn').click();
 return {h:[...document.querySelectorAll('#box h3')].map(h=>h.innerText),tom:document.querySelector('#box .slot:not([data-tool]) small').innerText,eat:!!document.querySelector('#box [data-eat=d_sal] small')}});
ok(bag.h.join('|').toLowerCase()=='tools|seeds and saplings|harvest|dishes','bag sections '+bag.h);
ok(bag.tom=='$60'&&bag.eat,'tomato shows $60, the salad shows its price');
// quests: a bar on the current and later quests, none on finished ones
const q=await p.evaluate(()=>{const S=_farm.S;__close();S.q=2;document.getElementById('menuBtn').click();document.querySelector('[data-x=quests]').click();
 return ['done','now','lock'].map(c=>document.querySelectorAll(`#box .qrow.${c} .qbar`).length+'/'+document.querySelectorAll(`#box .qrow.${c}`).length)});
ok(q[0]=='0/2'&&q[1]=='1/1'&&q[2].split('/')[0]==q[2].split('/')[1],'quest bars '+q);
const kb=await p.evaluate(()=>{__close();document.getElementById('menuBtn').click();document.querySelector('[data-x=controls]').click();return [...document.querySelectorAll('#box h3')].map(h=>h.innerText.toLowerCase()).join('|')});
ok(kb=='keyboard|controller','computer: keyboard and controller only '+kb);
// phone held upright: touch controls, no keyboard help, what's in hand on its own row
const m=await b.newPage({viewport:{width:390,height:844},hasTouch:true,isMobile:true});m.on('pageerror',e=>errs.push(e.message));
await m.goto('file://'+process.argv[2]);await m.waitForFunction(()=>window._farm,null,{timeout:120000});await m.waitForTimeout(1000);
const ph=await m.evaluate(()=>{__close();const r=id=>document.getElementById(id).getBoundingClientRect();document.getElementById('menuBtn').click();document.querySelector('[data-x=controls]').click();
 return {h:[...document.querySelectorAll('#box h3')].map(h=>h.innerText.toLowerCase()).join('|'),help:getComputedStyle(document.querySelector('.help')).display,hand:r('hand').bottom<=r('menuBtn').top+1&&r('hand').width>300}});
ok(ph.h=='touch|controller','phone: touch and controller only '+ph.h);
ok(ph.help=='none'&&ph.hand,'phone: keyboard help hidden, in-hand bar on its own full row');
console.log('errors',errs);console.log(bad||errs.length?'FAILS':'ALL PASS');await b.close()})();
