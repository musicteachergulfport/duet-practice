#!/usr/bin/env python3
"""Cut the recorded piano notes one piece needs into scores/<piece>/piano.json.

usage: make_piano.py scores/<piece> <SalamanderGrandPiano checkout>/Samples
Source: github.com/sfzinstruments/SalamanderGrandPiano, by Alexander Holm, CC BY 3.0.
needs: pip install numpy imageio-ffmpeg
"""
import base64, json, subprocess, sys
from concurrent.futures import ThreadPoolExecutor
from pathlib import Path
import imageio_ffmpeg, numpy as np
FF, SR = imageio_ffmpeg.get_ffmpeg_exe(), 48000
LAYERS = [5, 8, 10, 13]                     # of the 16 recorded strengths, softest first
MINBPM = 40
d, src = Path(sys.argv[1]), Path(sys.argv[2])
s = json.loads((d / 'score.json').read_text())
names = {0: 'C', 3: 'D#', 6: 'F#', 9: 'A'}
near = lambda m: min(range(m - 1, m + 2), key=lambda r: (r % 3, abs(r - m)))   # recorded every minor third
need = {}
for m in s['measures']:
    for ev in m['staves'].values():
        for e in ev:
            for n in e['midi']:
                need[near(n)] = max(need.get(near(n), 0), e['d'])

def cut(job):
    r, lay = job
    raw = subprocess.run([FF, '-v', 'error', '-i', str(src / f'{names[r%12]}{r//12-1}v{lay}.flac'), '-f', 'f32le', '-ac', '2', '-ar', str(SR), '-'], capture_output=True, check=True).stdout
    x = np.frombuffer(raw, np.float32).reshape(-1, 2).copy()
    a = np.abs(x).max(1); on = int(np.argmax(a > .03 * a.max()))
    st = max(0, on - int(.004 * SR)); n = int((need[r] * 60 / MINBPM + .5) * SR); x = x[st:st + n]
    x[:96] *= np.linspace(0, 1, 96)[:, None]; k = min(len(x), int(.35 * SR)); x[-k:] *= (np.cos(np.linspace(0, np.pi, k))[:, None] + 1) / 2
    loud = 10 * np.log10((x[:int(.4 * SR)] ** 2).mean()); pk = np.abs(x).max(); x *= .89 / pk
    mp3 = subprocess.run([FF, '-v', 'error', '-f', 'f32le', '-ac', '2', '-ar', str(SR), '-i', '-', '-c:a', 'libmp3lame', '-q:a', '3', '-f', 'mp3', '-'], input=x.astype(np.float32).tobytes(), capture_output=True, check=True).stdout
    return r, lay, loud, 20 * np.log10(pk / .89), mp3

with ThreadPoolExecutor(4) as ex:
    res = list(ex.map(cut, [(r, l) for r in sorted(need) for l in LAYERS]))
clips, tot = [], 0
for i, lay in enumerate(LAYERS):
    rs = [x for x in res if x[1] == lay]; P = np.array([x[0] for x in rs]); Ld = np.array([x[2] for x in rs])
    fit = np.polyval(np.polyfit(P, Ld, 2), P); ref = np.interp(60, P, fit)
    print(f'strength {lay:2}: level at middle C {ref:.1f} dB, note-to-note unevenness {np.std(Ld-fit):.1f} dB (halved)')
    for (r, _, ld, g, mp3), f in zip(rs, fit):       # keep the piano's own bass/treble balance, even out odd notes by half
        clips.append(dict(r=r, l=i, g=round(float(g + (f - ld) / 2 - ref), 2), d=base64.b64encode(mp3).decode())); tot += len(mp3)
(d / 'piano.json').write_text(json.dumps(clips, separators=(',', ':')))
print(len(clips), 'clips', round(tot / 1e6, 2), 'MB of audio')
