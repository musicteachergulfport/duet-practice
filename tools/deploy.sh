#!/bin/bash
# tools/deploy.sh "What changed": commits everything to main and puts dist/ on the live page (gh-pages branch).
# Run tests/run.sh first. A second argument is added to the end of the commit message.
set -e; cd "$(dirname "$0")/.."; [ -n "$1" ] || { echo 'usage: tools/deploy.sh "What changed"'; exit 1; }
M="$1"; [ -n "$2" ] && M="$M

$2"
cp player/{sw.js,app.webmanifest,icon-180.png,icon-512.png} dist/
git fetch -q origin main gh-pages
git add -A; git status --short; git diff --cached --quiet || git commit -q -m "$M"
git push origin HEAD:main 2>&1 | tail -1
# gh-pages holds only the page, its offline helper and what the Home Screen needs
T=$({ printf '100644 blob %s\t.nojekyll\n' "$(git hash-object -w --stdin </dev/null)"; for f in app.webmanifest icon-180.png icon-512.png index.html sw.js; do printf '100644 blob %s\t%s\n' "$(git hash-object -w dist/$f)" $f; done; } | git mktree)
C=$(git commit-tree "$T" -p origin/gh-pages -m "$M"); git push origin "$C:refs/heads/gh-pages" 2>&1 | tail -1
# GitHub takes one to ten minutes; wait until the live page really is this build
U=https://musicteachergulfport.github.io/duet-practice/
for i in $(seq 1 ${WAIT:-20}); do sleep 5; if curl -s --compressed "$U?v=$RANDOM$i" | cmp -s - dist/index.html; then echo "live: $U"; exit 0; fi; done
echo "pushed, but not live yet: check the Pages run on GitHub (Actions), then compare again"
