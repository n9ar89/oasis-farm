import sys
# offline file -> iPhone file: home-screen app tags after the viewport meta, the service worker before </body>
s=open(sys.argv[1]).read()
vp='viewport-fit=cover">\n';assert s.count(vp)==1
s=s.replace(vp,vp+'<link rel="manifest" href="manifest.webmanifest"><meta name="apple-mobile-web-app-capable" content="yes"><meta name="apple-mobile-web-app-title" content="Oasis Farm"><meta name="apple-mobile-web-app-status-bar-style" content="black"><link rel="apple-touch-icon" href="icon-192.png">\n')
e='</script>\n</body>';assert s.count(e)==1,s.count(e)
s=s.replace(e,"</script>\n<script>if('serviceWorker' in navigator)navigator.serviceWorker.register('sw.js')</script></body>")
open(sys.argv[2],'w').write(s)
