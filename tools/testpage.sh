#!/bin/bash
# Puts a branch on the hidden test page (next-look/) without touching a public file.
#   bash tools/testpage.sh FOLDER BRANCH      FOLDER is the checkout that stands on main. AGAIN=1 runs over its own staged files.
# It stops before the commit: read what it prints, then commit and push on main.
set -e; cd "${1:?folder of the checkout on main}"; B=${2:?branch}
[ -z "$(git status --porcelain)" ] || [ -n "$AGAIN" ] || { echo "that checkout is not clean"; git status --short | head; exit 1; }
[ "$(git branch --show-current)" = main ] || { echo "not on main"; exit 1; }
git fetch -q; git merge -q --ff-only origin/main
# what is changed but not committed on the branch would be missing on the page
W=$(git worktree list --porcelain | awk -v b="branch refs/heads/$B" '/^worktree /{w=substr($0,10)} $0==b{print w}'); OF="src next assets sfx fonts lib CHANGELOG.md CREDITS.md"; [ -z "$W" ] || [ -z "$(git -C "$W" status --porcelain -- $OF)" ] || { echo "NOT COMMITTED on $B:"; git -C "$W" status --short -- $OF; exit 1; }
# files that are new on the branch; a file that the public page already has is never changed
NEW=$(git diff --name-status HEAD "$B" -- assets sfx fonts lib | awk '$1=="A"{print $2}'); CH=$(git diff --name-status HEAD "$B" -- assets sfx fonts lib | awk '$1=="M"{print $2}' | grep -v '^lib/jss-look.js$' || true)
[ -z "$CH" ] || { echo "CHANGED ON THE BRANCH, needs a look:"; echo "$CH"; }
[ -z "$NEW" ] || git checkout "$B" -- $NEW
# the cards of area three: only the test page shows them (0.5.0 has no such streets)
CARDS=$(echo "$CH" | grep -E "^assets/ui/street1[2-7]\.webp$" || true); [ -z "$CARDS" ] || git checkout "$B" -- $CARDS
git show "$B:lib/jss-look.js" > lib/jss-look-080.js
for f in $(comm -23 <(ls next-look | sort) <(git ls-tree --name-only "$B" src/ | sed 's#src/##' | sort)); do [ "$f" = index.html ] || git rm -q "next-look/$f"; done
git archive "$B" src | tar -x -C next-look --strip-components=1
sed -i "s#'../lib/jss-look.js'#'../lib/jss-look-080.js'#" next-look/main.js; grep -q "jss-look-080" next-look/main.js
git show "$B:next/index.html" | sed 's#src="src/main.js"#src="next-look/main.js"#; s#Test Build#New Look Test#' > next-look/index.html; grep -q 'src="next-look/main.js"' next-look/index.html
git show "$B:CHANGELOG.md" > CHANGELOG.md; git show "$B:CREDITS.md" > CREDITS.md
git add -A next-look assets sfx lib CHANGELOG.md CREDITS.md $([ -d fonts ] && echo fonts)
BAD=$(git diff --cached --name-status | grep -E '	(next|src|live|light)/|	index\.html$|	lib/jss-look\.js$' || true); [ -z "$BAD" ] || { echo "WOULD TOUCH A PUBLIC FILE:"; echo "$BAD"; exit 1; }
MOD=$(git diff --cached --name-status | grep '^M' | grep -vE '	(next-look/|CHANGELOG\.md$|CREDITS\.md$|lib/jss-look-080\.js$|assets/ui/street1[2-7]\.webp$)' || true); [ -z "$MOD" ] || { echo "CHANGES A SHARED FILE:"; echo "$MOD"; exit 1; }
# card pictures: a copy of another one is a placeholder that was never replaced
DUP=$(md5sum assets/ui/*.webp | sort | uniq -w32 -D | awk '{print $2}'); [ -z "$DUP" ] || { echo "PLACEHOLDER PICTURES, not ready:"; echo "$DUP"; exit 1; }
# every file the page names must exist
grep -ohE "(assets|sfx|fonts|lib)/[A-Za-z0-9_./-]+\.(webp|png|jpg|glb|json|js|hdr|ogg|mp3|wav|woff2|m4a)" next-look/*.js next-look/index.html | sort -u | while read -r f; do [ -f "$f" ] || echo "missing: $f"; done
N=$(git diff --cached --name-only | wc -l); echo "$N files staged"; git diff --cached --name-status | head -40
