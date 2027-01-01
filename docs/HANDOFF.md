# Handoff, 1 January 2027

Read `CLAUDE.md`, `docs/BUILDING.md` and, for listening, `docs/LISTENING.md` first. This file is only where things stand.

## Where the work is
- **Live** (branch `main`): https://musicteachergulfport.github.io/duet-practice/ . Has the new look (the teacher asked for it to go live on
  1 January 2027, with the plain slider), Test Me for everyone, smooth scrolling, and the speed test at the address ending in `#fps`.

- **Touch, live since 1 January 2027**: one finger scrolls, press and hold loops, red dots move the ends, Undo for a replaced loop; Home Screen icon.
  Full run: 324 passed, 1 failed ("settings remembered", the known one). Also tried in Safari's engine with pretend fingers. **Not yet tried on the iPad**:
  ask whether the hold (`HOLD`, 430 ms) feels too long or too short, and whether the icon and full screen work.
- **Also live**: big beat numbers in every count-in; a score card after Test Me (`docs/LISTENING.md`). Ask whether the colour limits (70, 90) suit the students
  and whether a good pianist really gets gold: a single key the app imagines would spoil it.
- Tests were audited: repeats and dead checks removed, 280 checks in about 3.5 minutes, "settings remembered" no longer fails by mistake.
- A native iPad app was discussed: only if Test Me's timing or smoothness falls short, or the App Store is wanted. Ask who manages the students' iPads.

## The new look
- Ebony surround, ivory text, brass for whatever is switched on or chosen, crimson only for the loop, Play as the only solid ivory button.
- Start page: two full-screen pictures. Secondo left and Primo right as on the bench; upright, Primo above Secondo.
- Bottom bar without boxes; choices are words with a brass line; rhythm names without tiles.
- Also fixed: loop handles and measure numbers were cut off at the top edge, and music beside a loop was only partly blurred.
- A map of the whole piece in place of the slider was tried and turned down by the teacher. Keep the plain slider.

## Checks on the new look
- Full run, without `tests/listen.js`: 261 passed, 3 failed.
  - "wrong key and left-out note found" (2): passed 3 times out of 3 when run alone, on the new look and on the live version.
    The cause of the failure in the full run was not found; a busy computer is a guess.
  - "settings remembered" (1): fails now and then, on the live version too. Already noted in `docs/BUILDING.md`.
- Safari's engine (`tests/webkit.py`): scrolling about 17 ms a frame, same as live. One pause of about 0.1 s in the "loop playing" run, in both versions.
- Full run before going live, `tests/listen.js` included: 269 passed, 1 failed ("settings remembered", which failed on the previous version too).
- Not tried on the iPad.

## Waiting for the teacher
1. A new screenshot of the `#fps` speed test on the iPad. The last one (app 48 frames a second, longest pause 73 ms) was before the scrolling
   was rebuilt. For 120: Settings > Apps > Safari > Advanced > Feature Flags, switch off "Prefer Page Rendering Updates near 60fps".
2. When a student plays a passage with several mistakes, what should they fix first? The answer was meant for a teaching skill.

## Still open
- The list "Still open, from a design review" in `docs/BUILDING.md`.
- In the upright layout, the Sound and Rhythm panels leave an empty area at lower right, and some Sound labels wrap.
- Try Test Me with a student and in later passages.
- Checking a whole take afterwards with the Transkun model: installing it was blocked by the session's permissions, so it needs the teacher's yes.
- Possible later: a mode that waits for the right note.
