#!/usr/bin/env bash
# Stills všech scén kompatibilních se stylem: engine/scripts/scene-sheet.sh <styleId> <outDir>
set -e
cd "$(dirname "$0")/.."
STYLE=$1; OUT=${2:-/tmp/scene-sheet}; mkdir -p "$OUT"
CH=${REMOTION_CHROME:-/opt/pw-browsers/chromium}
for S in $(npx tsx -e "import('./src/scenes/index.ts').then(m=>console.log(Object.keys(m.SCENES).filter(n=>m.sceneAllowedIn(n,'$STYLE')).join(' ')))"); do
  npx remotion still src/index.ts SceneStill "$OUT/$STYLE-$S-v.png" --frame=75 --props="{\"styleId\":\"$STYLE\",\"scene\":\"$S\"}" --browser-executable=$CH --log=error
  npx remotion still src/index.ts SceneStill-16x9 "$OUT/$STYLE-$S-h.png" --frame=75 --props="{\"styleId\":\"$STYLE\",\"scene\":\"$S\"}" --browser-executable=$CH --log=error
done
