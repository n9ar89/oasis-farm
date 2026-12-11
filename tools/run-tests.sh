#!/bin/sh
# Run every game check on index.html: sh tools/run-tests.sh   (needs node, python3 and playwright with chromium)
# Exit code 0 only when every check prints ALL PASS.
cd "$(dirname "$0")/.." || exit 1
T=$(mktemp -d)
python3 tools/mktest.py index.html "$T" >/dev/null || exit 1
fail=0
for t in tools/tests/*.js; do
  f="$T/test-en.html"; [ "$(basename "$t")" = arabic.js ] && f="$T/test-ar.html"
  out=$(node "$t" "$f" 2>&1)
  last=$(printf '%s\n' "$out" | tail -1)
  echo "$(basename "$t"): $last"
  [ "$last" = "ALL PASS" ] || { fail=1; printf '%s\n' "$out" | grep -v '^PASS' | head -20; }
done
rm -rf "$T"
exit $fail
