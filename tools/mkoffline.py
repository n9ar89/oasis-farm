# iPhone file -> offline file (the one-file copy sent to the user): python3 tools/mkoffline.py index.html Oasis-Farm-3D-vN.html
# undoes mkiphone.py: drops the home-screen app tags and the service worker line
import sys,re
s=open(sys.argv[1],encoding='utf-8').read()
vp='viewport-fit=cover">\n'
i=s.index(vp)+len(vp);j=s.index('\n',i)+1
assert s[i:j].startswith('<link rel="manifest"'),'no app tags after the viewport line'
s=s[:i]+s[j:]
e="</script>\n<script>if('serviceWorker' in navigator)navigator.serviceWorker.register('sw.js')</script></body>"
assert s.count(e)==1;s=s.replace(e,'</script>\n</body>')
assert 'https://' not in s
open(sys.argv[2],'w',encoding='utf-8').write(s)
