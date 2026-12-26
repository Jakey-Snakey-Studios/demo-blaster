#!/bin/bash
# every street's usual solution as flat diagrams and numbers, side by side: bash tools/qa/fallall.sh outfolder
cd "$(dirname "$0")/../.."; D=$1; mkdir -p "$D"; for s in "0 0R" "1 2R,0R" "2 2R,0R,1R" "3 1R,2R,0R" "4 0R,2R,3R,5R" "5 1R,4R,0R"; do set -- $s; (STREET=$1 timeout 100 node tools/qa/fallview.mjs $2 .4 "$D/f$1.json" > "$D/f$1.txt" 2>&1) & done; wait; cat "$D"/f?.txt | cut -c1-620
