# score.txt format

Header lines are `key: value`. Then each measure starts with `=N`, followed by one line per staff.

    staff P1: Primo RH, treble      staff id, name, starting clef
    part P: Primo = P1 P2           part id, name, its staves
    player P: Anna                  who plays the part (optional)
    section: 1-8 Theme, soft        practice section button
    spot: 25-26 Bracketed           unused since trouble spots were removed
    systems: 1 6 11 | 16 21 26      first measure of each printed system, pages split by |
    meter: 4/4    tempo: 120    key: 0     (key = sharps, negative = flats)

| Write | Meaning |
|---|---|
| `qC5` | quarter C5 (middle C = C4). Lengths: w h q e s t |
| `h.F5` | dotted half |
| `qE4G4` | chord, low to high |
| `F#4` `Bb2` | always write the sounding pitch, even when the accidental is only implied |
| `qr` `R` | rest / whole-measure rest |
| `e[C4 D4 E4 F4]` | beamed group of eighths |
| `*4` | repeat the note or group 4 times |
| `'` `_` `>` `(` `)` | staccato, tenuto, accent, slur start, slur end (after the note) |
| `clef:bass` | clef change at this point |

Dynamics, one line per part: `DP p@1 f@4` (mark @ beat), `DP <@2:5` (hairpin from beat 2 to the barline),
`DP <@4:66@1` (hairpin ending at measure 66 beat 1), `DP cresc@4`.
