# Handoff, 1 January 2027

Read `CLAUDE.md`, `docs/BUILDING.md` and, for listening, `docs/LISTENING.md` first. This file is only where things stand.

## Where the work is
- **Live** (branch `main`, commit 2743aba): https://musicteachergulfport.github.io/duet-practice/ . Has Test Me for everyone, smooth scrolling,
  and the speed test at the address ending in `#fps`.
- **Finished but not live**: the new look, on branch `claude/vigilant-mendel-motti0` (commit f4934e0 and this handoff).
  The teacher was sent pictures of it and has not yet said yes or no to putting it live.

## The new look
- Ebony surround, ivory text, brass for whatever is switched on or chosen, crimson only for the loop, Play as the only solid ivory button.
- Start page: two full-screen pictures. Secondo left and Primo right as on the bench; upright, Primo above Secondo.
- Bottom bar without boxes; choices are words with a brass line; rhythm names without tiles.
- Also fixed: loop handles and measure numbers were cut off at the top edge, and music beside a loop was only partly blurred.
- Optional, not included: a map of the whole piece in place of the slider. `git apply docs/piece-map.patch`, then build. It goes against the
  recorded decision for a plain slider, and the "one slim menu bar" check in `tests/play-view.js` guards that, so it needs the teacher's yes.

## Checks on the new look
- Full run, without `tests/listen.js`: 261 passed, 3 failed.
  - "wrong key and left-out note found" (2): passed 3 times out of 3 when run alone, on the new look and on the live version.
    The cause of the failure in the full run was not found; a busy computer is a guess.
  - "settings remembered" (1): fails now and then, on the live version too. Already noted in `docs/BUILDING.md`.
- Safari's engine (`tests/webkit.py`): scrolling about 17 ms a frame, same as live. One pause of about 0.1 s in the "loop playing" run, in both versions.
- `tests/listen.js` (listening accuracy) was not rerun; the listening code did not change.
- Not tried on the iPad.

## Waiting for the teacher
1. Put the new look live? And with the slider or the map?
2. A new screenshot of the `#fps` speed test on the iPad. The last one (app 48 frames a second, longest pause 73 ms) was before the scrolling
   was rebuilt. For 120: Settings > Apps > Safari > Advanced > Feature Flags, switch off "Prefer Page Rendering Updates near 60fps".
3. When a student plays a passage with several mistakes, what should they fix first? The answer was meant for a teaching skill.

## Still open
- The list "Still open, from a design review" in `docs/BUILDING.md`.
- In the upright layout, the Sound and Rhythm panels leave an empty area at lower right, and some Sound labels wrap.
- Try Test Me with a student and in later passages.
- Checking a whole take afterwards with the Transkun model: installing it was blocked by the session's permissions, so it needs the teacher's yes.
- Possible later: a mode that waits for the right note.
