#!/bin/sh
# Usage: sh bump.sh  -> bumps the build number everywhere so phones always load the newest code.
set -e
cd "$(dirname "$0")"
N=$(($(cat BUILD 2>/dev/null || echo 22) + 1)); echo $N > BUILD
sed -i -E "s#app\.js(\?v=[0-9]+)?\"#app.js?v=$N\"#" index.html
sed -i -E "s#app\.css(\?v=[0-9]+)?\"#app.css?v=$N\"#" index.html
sed -i -E "s#\./data/(bank|lessons|coach)\.js(\?v=[0-9]+)?\"#./data/\1.js?v=$N\"#g" app.js
sed -i -E "s#ptcb-tutor-v[0-9]+#ptcb-tutor-v$N#" sw.js
echo "build $N"
