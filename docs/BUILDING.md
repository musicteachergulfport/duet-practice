# How this was built, and how to carry on

Read this first in a new session. `README.md` covers adding a piece; this file covers the player, the decisions
behind it, and how to change it safely.

## What it is
A practice page for a piano duet: Koželuh, Sonata No. 1, Allegro (126 measures, 4/4, C major). The parts are called
Primo and Secondo, with no names of people. The student picks a part and the page plays the other. It runs on iPads (touch, landscape and
portrait) and on PCs (mouse), online or offline.

- Live page: https://musicteachergulfport.github.io/duet-practice/ (served from the `gh-pages` branch)
- Source: `main`. The repository and the page are public.

## The everyday loop
1. Edit `player/template.html` (nearly all of the player: styles, markup and code in one file).
2. Build: `python3 tools/build_player.py scores/kozeluh-sonata-1 dist/index.html` (needs `pip install verovio`).
3. Test: `tests/run.sh` (about 4 minutes), or name single tests: `tests/run.sh hands`. Each check should guard something a student would notice; do not repeat it at every screen size unless the size matters.
   Needs Node with Playwright and Chromium. Screenshots and logs land in `tests/out/`.
4. Look: `node tests/screenshots.js`, then open `tests/out/k1.png` to `k4.png`. Always look before showing or uploading.
5. Upload: `tools/deploy.sh "What changed"`. It commits, pushes `main` and `gh-pages`, and waits until the live
   page is identical to the build. GitHub sometimes queues for several minutes.
6. The first opening shows the saved offline copy. When the new version has been fetched (up to half a minute), a red
   "New version ready: Update" button appears on the start page and above the score. It never shows while playing.

A single file must stay under about 16 MB if it is also to be kept as a Claude artifact; it is now 15.9 MB, nearly all
of it recordings. GitHub Pages itself has more room.

## Where things are
| Path | What |
|---|---|
| `player/template.html` | the player |
| `player/rhythms.js`, `player/drums.json` | 12 world rhythms and their recorded percussion |
| `player/listen.js`, `player/ear.json`, `player/check.js` | Test Me: the ear, its model, the run and the marks (`docs/LISTENING.md`) |
| `player/sw.js` | keeps the page for offline use |
| `player/app.webmanifest`, `player/icon-*.png` | name and icon on the Home Screen |
| `scores/<piece>/score.txt` | the transcription, the source for everything musical (`docs/FORMAT.md`) |
| `scores/<piece>/score.json`, `.musicxml`, `piano.json` | generated: notes, and the piano recordings the piece needs |
| `scores/<piece>/start-P.jpg`, `start-S.jpg` | optional start-page pictures, one per part |
| `tools/art/` | draws those pictures in code (`node tools/art/render.js`) |
| `tools/` | score checker, piano and drum preparation, page builder, `deploy.sh` |
| `tools/ear/` | trains and measures the listening model |
| `tests/` | browser tests |
| `mockup/` | the first design, kept for reference only |

The chain: photos → `score.txt` → `score.py` → `score.json` + `score.musicxml` → `build_player.py` (engraves with
Verovio, adds sound) → `dist/index.html`.

## Inside `template.html`
- `S` settings (saved in the browser), `T` transport (position, playing), `G` notation, `EV` all notes with times.
  Time is in quarter notes from 0; `LEN` is a measure, `BEAT` a beat.
- Sound: a look-ahead scheduler on Web Audio. `perform` shapes notes, `click` and `hit` play metronome and percussion.
- Notation: one long SVG. `setView` moves the window over it, `plan` decides one row or stacked rows for a long loop,
  `setStack` lays rows out, `paint` follows the music.
- Loop: `edge`/`between` give the position of a beat boundary, `bx` any boundary. The rail, its end dots, the dotted
  lines and the blur all use them, so change positions there and nowhere else. `putLoop` draws, `focus` places the blur
  and dotted lines, `drawLoop` animates, `adjusting` shows the dotted lines for a moment.
- Touch and mouse: `dragger` decides what a touch is (swipe, hold, red dot, tap), `dragScore` does it: `scroll` moves the page, `pressing` draws the lines
  of a hold, `held` and `spread` make the loop, `grip` finds a red dot under a finger. Times and distances: `WAIT`, `HOLD`, `SLIP`. `offerUndo` keeps a replaced loop for 7 s.
- Hands: `setHand`. Play view: the `playing` class on `#app`.
- The place slider in the menu bar is a plain range input, `#pos`, one step per measure.
- `window.duet` exposes these to the tests.

## Decisions already made (please keep)
**Sound**
- One piano only: the Steinway recordings, warm and close with a little extra reverb. No choice of pianos.
- Tempo 20 to 200, goal 120. The metronome button stays on the main screen, also while playing.
- A chosen rhythm replaces the metronome, count-in included. With no rhythm, the count-in is a plain click.

**Loops**
- Dragging is smooth, with no snapping until release. Adjusting an end must never lose the loop or move the other end.
- Loops may start and stop in mid-measure, and the count-in follows.
- The whole loop is always visible: zoom out or stack rows. Dragging past the page edge zooms out at once, mouse included.
- In **every** count-in a large see-through beat number counts over the score: at the start, before each repeat and in Test Me (the user asked for it
  everywhere). Before repeats it follows the "Count-in before each repeat" switch under Sound.
- Loops are set only on the score, by dragging, and with the Loop button. The user had the plus and minus controls for start and end,
  the speed trainer and the trouble spots removed, to give the score more room. (`spot:` lines in `score.txt` are now unused.)
- Loop on with nothing chosen gives 2 measures from the current one.
- No boxes, bands or coloured notes (the marks of a check are the one exception). Music outside the loop is blurred; the loop is sharp in normal black and grey.
- The dotted edge line shows only while an edge is being moved.
- Inside a measure an edge falls midway between the printed notes or rests; at a measure boundary it is on the barline.
- The rail is above Primo when you play Primo and below Secondo when you play Secondo.

**Screen**
- **One finger scrolls, press and hold loops** (the user found one finger for loops and two for scrolling unnatural). Under half a second of holding makes the
  measure under the finger the loop; drawing on without lifting adds beats either way. Only the red dots move the ends of a loop, at once and with a generous
  touch area, so a swipe never changes a loop. Two fingers still scroll. With a mouse, dragging loops and the wheel scrolls, as before.
- While holding, two crimson lines run from the finger to the barlines: they show what will be looped, and a fingertip does not hide them as it would a ring.
  iPads cannot vibrate, so this is the only signal. Holding elsewhere replaces the loop and offers Undo, in grey because red means the loop.
- Home Screen: `player/app.webmanifest` and the icons (`node tools/art/icon.js` draws them): the red felt above the keys as the loop line with its dots.
- The page comes to rest on a **beat** (the user asked for beats, not measures) and, when stopped, Play
  starts on that beat. While playing, scrolling is only a look: the page returns to the music when the fingers lift. Scrolling never changes the loop.
- Movement must be truly smooth; the user found it jarring three times. The music is one long film (`G.film`) behind a window (`G.clip`), moved only
  by a CSS transform (`slide`). **Every measure is a small svg with a layer of its own** (`G.m[i].card`; `show`, `draw`, `ahead`), drawn a page ahead, one in
  each frame. Measured on the user's iPad Pro (M1): one large svg froze for 73 ms each time new music came into view (30 to 48 frames a second), layers per
  measure held 60 with no pause. So never put the notes back into one svg, and never change sizes or a viewBox to scroll.
  While the notes change size the film is stretched (`G.sizing`) and drawn sharp once at the end. The play bar, loop rail and handles are layers too.
  `comeToRest` is a spring that takes over the speed of the fingers and never turns back. Page turns glide (`turn`); far jumps fade.
- The music fills the page from side to side (`fill`): when its height sets the size of the notes, more measures come into view, never blank paper.
- No `backdrop-filter` blur on anything that moves: measured in Safari's engine it halves the frame rate (32 ms a frame against 17), and Chrome does
  not show it. While the page slides or a loop is dragged, a plain veil replaces the blur (`.moving`, `.adj`). The play bar is its own layer.
  Measure smoothness in Safari's engine: `tests/webkit.py` (needs `apt-get install webkit2gtk-driver xvfb`). On a real iPad, the address ending in `#fps` (`player/speed.js`) has a speed test and shows the
  frame rate of each movement. Low Power Mode holds Safari to 30 frames a second; no page can change that.
- `G.win.getScreenCTM` is our own `screen()`: Safari has been known to leave CSS transforms out of its answer.
- The other part is grey; mine is black. The look is a piano: ebony surround, white page, ivory text, **crimson only for the loop, brass for whatever is
  switched on or chosen, and Play as the only solid ivory button**. No boxes inside boxes: the bottom bar is one surface, choices are words with a brass line.
- Start page: lying down the halves are as on the bench (Secondo left, Primo right), upright as in the score (Primo above).
- Playing hides everything except score, measure number, tempo, metronome, Pause and repeat count.
- Measure numbers over the music are small and only where the printed score starts a new line (`systems:` in
  `score.txt`), never over every measure. Notes are spaced tightly (`spacingLinear` in `build_player.py`) so that four
  measures fill an iPad in landscape and are as large as possible.
- The score gets the space: above it is only one thin line, with a small measure number on the left and the loop or a
  hint on the right. No beat counter. The metronome button is beside Tap, with the tempo controls.
- One slim black menu bar: title, place slider with ‹ and › (one measure back or on), Hear, player, Loop. The slider only moves through the piece; loops are
  made and adjusted on the score. No section buttons or labels (`section:` lines in `score.txt` are unused by the player).
- Every opening starts at measures 1 to 4, Loop off, 100 bpm. Volumes, rhythm and hands are remembered.
- RH and LH beside each staff switch that hand off (silent, faded). If it is your own hand and Hear is "Other part",
  Hear changes to "Both" so the remaining hand sounds; switching it on again restores Hear.
- Start page: crochet and piano for Primo, an original glowing cavern with a lone pianist for Secondo. Artwork is our own;
  no characters or scenes from games or films.

**Notation**
- An accidental holds for the whole measure. Fingerings and pencil marks are left out.

## Still open, from a design review
1. Panels (Rhythm, Sound) should slide over the score instead of shrinking it.
2. Name the Hear buttons: Secondo / Both / Me for Primo, Primo / Both / Me for Secondo.
3. Save tempo and loop separately for Primo and Secondo. It matters only if they share one iPad: ask.
4. With Metronome selected, the Rhythm panel should show only click volume and accent.

Decided against: blue and berry part colours, a headline font, a map of the whole piece in place of the slider. Parked: progress and rewards, phone and Chromebook
layouts, keyboard shortcuts.

## Test Me
The app listens to the student and marks the notes on the score. Everything about it, the decisions, how it works, what was learned
on the user's piano, results and open questions, is in **`docs/LISTENING.md`**. Read that before changing it.

## Known limits
- Automatic tests run only in Chromium. The user tries it on a real iPad in Safari; blur and touch have not been checked there on purpose.
- When a drag zooms out at the page edge, frames are slower (about 15 a second on a slowed-down processor).
- Two parts of two staves each, and no key signature in the left margin.

## Working notes
- Test with a mouse as well as touch, at PC window sizes too: several bugs appeared only there.
- After uploading, compare the live page with the build before saying it is live. An upload has failed silently once.
- `.gitignore` leaves out photos and review PDFs on purpose: they show the printed score. `start-?.jpg` is the exception.
- Keep personal details such as email addresses out of the repository; it is public.
- A test that reloads the page must open it from a web address (`open(…, web)` in `tests/lib.js`): Chromium often forgets what a local file has saved.
  This made "settings remembered" fail now and then. The app was never at fault.
- In the tests, hold-at-the-edge drags may reach one beat further, because the music keeps gliding while held.
