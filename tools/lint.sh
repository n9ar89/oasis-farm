#!/bin/sh
# Lint the game code inside index.html with ESLint 9: sh tools/lint.sh   (npx fetches eslint the first time)
# Expect 0 problems. Empty catch blocks are allowed (storage can be full or blocked; the game goes on), and so are the props toonM drops with ...rest.
cd "$(dirname "$0")/.." || exit 1
T=$(mktemp -d)
python3 -c "
import sys
s=open('index.html',encoding='utf-8').read()
i=s.index('const VERSION=');a=s.rindex('<script>',0,i)+8;b=s.index('</script>',i)
open(sys.argv[1],'w',encoding='utf-8').write(s[a:b])" "$T/g.js" || exit 1
cp tools/eslint.config.js "$T/"
(cd "$T" && npx --yes eslint@9 g.js); rc=$?
rm -rf "$T"
exit $rc
