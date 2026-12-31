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
3. Test: `tests/run.sh` (about 4 minutes), or `tests/run.sh quick`, or name single tests: `tests/run.sh hands`.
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
| `player/sw.js` | keeps the page for offline use |
| `scores/<piece>/score.txt` | the transcription, the source for everything musical (`docs/FORMAT.md`) |
| `scores/<piece>/score.json`, `.musicxml`, `piano.json` | generated: notes, and the piano recordings the piece needs |
| `scores/<piece>/start-P.jpg`, `start-S.jpg` | optional start-page pictures, one per part |
| `tools/art/` | draws those pictures in code (`node tools/art/render.js`) |
| `tools/` | score checker, piano and drum preparation, page builder, `deploy.sh` |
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
- Dragging a loop: `dragger` and `dragScore`.
- Two-finger scrolling (also trackpad and mouse wheel): `dragger` spots it, `scroll` in `dragScore` moves the page.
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
- In the count-in before each repeat of a loop, a large see-through beat number counts over the score. Not before the
  first time through, and never with Loop off. It follows the "Count-in before each repeat" switch under Practice.
- Loop on with nothing chosen gives 2 measures from the current one.
- No boxes, bands or coloured notes (the marks of a check are the one exception). Music outside the loop is blurred; the loop is sharp in normal black and grey.
- The dotted edge line shows only while an edge is being moved.
- Inside a measure an edge falls midway between the printed notes or rests; at a measure boundary it is on the barline.
- The rail is above Primo when you play Primo and below Secondo when you play Secondo.

**Screen**
- One finger loops, two fingers scroll. The page comes to rest on a measure and, when stopped, Play starts there. While
  playing, scrolling is only a look ahead or back: on release the page returns to the music. Scrolling never changes the loop.
- The other part is grey; mine is black. Black lacquer surround, white page, crimson for the loop.
- Playing hides everything except score, measure number, tempo, metronome, Pause and repeat count.
- Measure numbers over the music are small and only where the printed score starts a new line (`systems:` in
  `score.txt`), never over every measure. Notes are spaced tightly (`spacingLinear` in `build_player.py`) so that four
  measures fill an iPad in landscape and are as large as possible.
- The score gets the space: above it is only one thin line, with a small measure number on the left and the loop or a
  hint on the right. No beat counter. The metronome button is beside Tap, with the tempo controls.
- One slim black menu bar: title, place slider with ‹ and › (one measure back or on), Hear, player, Loop. The slider only moves through the piece; loops are
  made and adjusted on the score. No section buttons or labels (`section:` lines in `score.txt` are unused by the player).
- Every opening starts at measures 1 to 4, Loop off, 100 bpm. Volumes, rhythm, hands and trouble spots are remembered.
- RH and LH beside each staff switch that hand off (silent, faded). If it is your own hand and Hear is "Other part",
  Hear changes to "Both" so the remaining hand sounds; switching it on again restores Hear.
- Start page: crochet and piano for Primo, an original glowing cavern with a lone pianist for Secondo. Artwork is our own;
  no characters or scenes from games or films.

**Notation**
- An accidental holds for the whole measure. Fingerings and pencil marks are left out.

## Still open, from a design review
1. Panels (Rhythm, Practice, Sound) should slide over the score instead of shrinking it.
2. Name the Hear buttons: Secondo / Both / Me for Primo, Primo / Both / Me for Secondo.
3. Save tempo, loop and spots separately for Primo and Secondo. It matters only if they share one iPad: ask.
4. The speed trainer should switch Loop on by itself; Undo for deleted spots and replaced loops.
5. With Metronome selected, the Rhythm panel should show only click volume and accent.
6. Rename "Practice" to "Loop & speed", add a Home Screen icon.

Decided against: blue and berry part colours, a headline font. Parked: progress and rewards, phone and Chromebook
layouts, keyboard shortcuts.

## In progress: "Check my playing"
The student plays alone on an acoustic piano, the iPad listens and marks the notes in real time. Agreed with the user:
it goes in a row at the top of the Practice panel (no new button or tab), steady tempo, one pass per check, the app
silent except for the count-in, marks while playing and a summary at the end. Right: green. Early or late: green with an
arrow. Missed: orange ring. Wrong key: orange x. Not sure: no mark. Accuracy matters more than keeping the sound on the iPad.
- Now being tried by the user: the row is hidden unless the address ends in `#listen-test` (`TRY` in `player/check.js`). Remove
  that condition, and the Share recording button, when the user says students may have it.
- `player/listen.js`: the engine (`listenEar`, model in `player/ear.json`, made by `tools/ear/`) and the judging (`listenJudge`).
  `player/check.js`: the run, the marks, the summary. `openEar` in `template.html`: microphone → audio thread → worker.
- Learned from the user's own piano and iPad (first recordings):
  - The ear hears that piano well: a chromatic scale 20 of 20, a Bach prelude about 62 of 64.
  - The iPad hears its own click 203 ms after sending it. `roundTrip` measures this from the count-in in every run; without it
    everybody seems late. Its audio clocks may also disagree, see `offset()`.
  - Real players drift. The judge goes along (`lag`), and a right key up to 0.6 s late or 0.3 s early is "right, late/early",
    never "missed" plus "wrong key".
  - Reading letters instead of the score does not work for testing or playing.
- The metronome during a check is `highTick`, above 7 kHz: it does not disturb the ear. The ordinary click doubles false wrong keys.
- Targets on the user's piano: 95% of right notes accepted, under 2% called wrong, 80% of mistakes caught, marks within about 100 ms.
- Next: more takes from the user, Secondo too; then an expert check of the whole take (Transkun, MIT licence, was the candidate; not tried yet).
- Hard cases: a note an octave above another struck with it, and Secondo in general. A clear wrong key beside such a note outweighs it.
- Recordings from the user's piano never go into the repository. The microphone needs https or localhost.
- `tests/listen.js` measures accuracy on the app's own piano; `tests/listen-ui.js` runs a check with a pretend microphone.

## Known limits
- Tested only in Chromium at iPad and PC sizes, never on a real iPad or in Safari. Blur and touch deserve a check there.
- When a drag zooms out at the page edge, frames are slower (about 15 a second on a slowed-down processor).
- Two parts of two staves each, and no key signature in the left margin.

## Working notes
- Test with a mouse as well as touch, at PC window sizes too: several bugs appeared only there.
- After uploading, compare the live page with the build before saying it is live. An upload has failed silently once.
- `.gitignore` leaves out photos and review PDFs on purpose: they show the printed score. `start-?.jpg` is the exception.
- Keep personal details such as email addresses out of the repository; it is public.
- In the tests, hold-at-the-edge drags may reach one beat further, because the music keeps gliding while held.
