#!/bin/sh
cd "$(dirname "$0")" || exit 1
[ -f dist/index.html ] || { echo 'Run "npm install && npm run build" once first.'; exit 1; }
node serve.mjs &
sleep 1
if command -v google-chrome >/dev/null; then google-chrome http://localhost:4173
else open -a "Google Chrome" http://localhost:4173; fi
wait
