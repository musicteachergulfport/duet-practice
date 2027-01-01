#!/bin/bash
# Runs every check against dist/index.html, a few at a time (about 6 minutes).
#   tests/run.sh            all      tests/run.sh quick     without the two long handle tests
#   tests/run.sh hands one-hand      only those
cd "$(dirname "$0")"; mkdir -p out; rm -f out/*.log
batch(){ for t in "$@"; do timeout 100 node $t.js > out/$t.log 2>&1 || echo "FAIL $t stopped early or timed out" >> out/$t.log & done; wait; }
if [ $# -gt 0 ] && [ "$1" != quick ]; then batch "$@"; else
 batch dragging hands default-loop
 batch play-view loop-edges start-page one-hand
 batch long-loops count-in scheduler controls
 batch notes tempo-loops ending metronome
 batch rhythms marks offline repeat-count update home-screen
 batch scrolling # alone: it times movement
 batch listen-ui hold
 batch listen
 if [ "$1" != quick ]; then for w in 1180 820; do timeout 170 node handles.js $w > out/handles-$w.log 2>&1 || echo "FAIL handles $w" >> out/handles-$w.log; done; fi
fi
echo "$(cat out/*.log | grep -c '^PASS') passed"; if grep -HE 'FAIL|ERR|Error|works: false' out/*.log; then exit 1; fi; echo "all good"
