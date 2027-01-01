#!/bin/bash
# Runs the checks against dist/index.html, four at a time, and says how long it took.
#   tests/run.sh              all
#   tests/run.sh hold hands   only those
# The accuracy of the ear (listen, the slowest) runs only when something about listening differs from the live version. tests/run.sh listen forces it.
cd "$(dirname "$0")"; mkdir -p out; rm -f out/*.log; T=$SECONDS
one(){ n=${1// /-}; set -- $1; s=$SECONDS; timeout 120 node $1.js $2 > out/$n.log 2>&1 || echo "FAIL $n stopped early or timed out" >> out/$n.log; echo "took $((SECONDS-s)) s" >> out/$n.log; }; export -f one
many(){ printf '%s\n' "${@:2}" | xargs -P $1 -I{} bash -c 'one "{}"'; }
if [ $# -gt 0 ]; then many 4 "$@"; else
 git fetch -q origin main 2>/dev/null; EAR=listen
 git diff --quiet origin/main -- ../player/listen.js ../player/ear.json ../scores listen.js && { EAR=; echo "listen: skipped, nothing about listening has changed"; }
 # longest first, so that nothing long is left over at the end
 many 4 $EAR hold "handles 1180" "handles 820" repeat-count dragging long-loops count-in rhythms play-view update hands ending default-loop tempo-loops \
  loop-edges score-card scheduler controls one-hand start-page metronome offline notes home-screen
 many 1 listen-ui scrolling # alone: they time sound and movement, and fail when the computer is busy
fi
echo "$(cat out/*.log | grep -c '^PASS') passed in $((SECONDS-T)) s"; if grep -HE '^FAIL|ERR|Error|PAGE ERROR' out/*.log; then exit 1; fi; echo "all good"
