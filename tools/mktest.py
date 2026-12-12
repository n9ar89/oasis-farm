# Make the two test copies the checks run on: python3 tools/mktest.py index.html OUTDIR
# test-en.html: the game plus test hooks (window.__T, window.__R); test-ar.html: the same, forced to Arabic
import sys,os
src,out=sys.argv[1],sys.argv[2]
s=open(src,encoding='utf-8').read()
# test copies open from file://, where a service worker cannot register: drop that line (the iPhone build has it)
s=s.replace("<script>if('serviceWorker' in navigator)navigator.serviceWorker.register('sw.js')</script>",'')
a2="window.__sleep=sleep;window.__close="
assert s.count(a2)==1,'test hook anchor not found'
t=s.replace(a2,"window.__R={scene,renderer,cam,TH,SX};window.__T={snap(){snapCam=true},bobY(){return bob.position.y},get AV(){return AV},ROOMS,FISH,get fishing(){return fishing},get fly(){return fly},fishG,keeper,fr,drawAnimals,applyUnlocks,setTool,BE,M,T,tileAt,hearts,prod,cam,kitchen,buildRoom,GIRLS,girl,heartsLog,shop,sleep,saveTxt,loadTxt,goFloor,caveIn,cv,caveAct,caveFind,lakeRoll,P,HSX,HSY,HR,get soakT(){return soakT},set soakT(v){soakT=v},falaj,BRY,get findK(){return findK},get charge(){return charge},marks,tools,inv};"+a2)
a="const AR=(()=>{try{return JSON.parse(localStorage.getItem('oasis-farm-3d')).lang=='ar'}catch{return false}})();"
assert t.count(a)==1,'language line not found'
os.makedirs(out,exist_ok=True)
open(os.path.join(out,'test-en.html'),'w',encoding='utf-8').write(t)
open(os.path.join(out,'test-ar.html'),'w',encoding='utf-8').write(t.replace(a,"const AR=true;"))
print('wrote',out+'/test-en.html',out+'/test-ar.html')
