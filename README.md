# Duet practice

Live page: https://musicteachergulfport.github.io/duet-practice/. To change the player or carry on the work, read `docs/BUILDING.md`.
How it listens to a student and marks the notes: `docs/LISTENING.md`.

Turns a photographed piano duet into a practice tool. Each piece is one folder in `scores/`;
nothing in `tools/` is specific to a piece.

## Adding a piece
1. Photograph every page in order: `1.jpg`, `2.jpg`, ... (photos stay out of git, see `.gitignore`).
2. Crop and enlarge each system, and transcribe it into `scores/<piece>/score.txt` (`docs/FORMAT.md`).
   Leave out fingerings and pencil marks. Watch for clef changes and accidentals that carry through a measure.
3. `python3 tools/score.py scores/<piece>` checks the beats in every staff of every measure, slur pairs, range and
   chord span, then writes `score.json` and `score.musicxml`.
4. Put the system positions in `pages.json`, then run `python3 tools/review.py scores/<piece> <photos> review.pdf`
   and compare every system by eye.
5. Compare passages that repeat; zoom into the photo wherever two copies differ.
6. List doubtful measures and get them confirmed before building the player.

7. Get the piano recordings: check out `github.com/sfzinstruments/SplendidGrandPiano`, then
   `python3 tools/make_piano.py scores/<piece> <checkout>` keeps only the notes this piece uses.
8. `python3 tools/build_player.py scores/<piece> dist/index.html && cp player/sw.js dist/` builds the player,
   one self-contained page. Its look and behaviour are in `player/template.html`.

Rhythms are shared by all 4/4 pieces: patterns in `player/rhythms.js`, percussion recordings in `player/drums.json`
(rebuilt with `tools/make_drums.py`).

Tools need `pip install verovio cairosvg pillow numpy scipy imageio-ffmpeg`.

## Using it offline on an iPad
iPad Safari does not run HTML files from the Files app. Host `dist/` at an https address (GitHub Pages, for example),
open it once in Safari, then Share > Add to Home Screen. `sw.js` keeps a copy for offline use.

## Limits
Two parts of two staves each. The left margin shows clefs but no key signature, so a piece not in C major or A minor
needs that added to `player/template.html`.

## Credits
Piano sound: Splendid Grand Piano, a Steinway recorded by AKAI, described by its publisher as public domain; mapped by kinwie.
Percussion: Versilian Community Sample Library and Karoryfer Samples' Swirly Drums, both CC0.
Listening model: trained on the MAESTRO dataset (Hawthorne et al., 2019), CC BY-NC-SA 4.0, so for non-commercial use only.
