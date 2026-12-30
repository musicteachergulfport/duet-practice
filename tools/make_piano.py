#!/usr/bin/env python3
"""Cut the recorded piano notes one piece needs into scores/<piece>/piano.json.

usage: make_piano.py scores/<piece> <SplendidGrandPiano checkout>
Source: github.com/sfzinstruments/SplendidGrandPiano, a Steinway recorded by AKAI, described there as public domain.
The warm tone and the small room are baked in here (WARM, ROOM). needs: pip install numpy scipy imageio-ffmpeg
"""
import base64, json, re, subprocess, sys
from concurrent.futures import ThreadPoolExecutor
from pathlib import Path
import imageio_ffmpeg, numpy as np
from scipy.signal import butter, sosfilt
FF, SR = imageio_ffmpeg.get_ffmpeg_exe(), 48000
LAYERS, TOP = ['PP', 'MP', 'MF', 'FF'], [.42, .60, .84, 9]      # recorded strengths and the level each reaches up to (HI in the player)
SLOWEST = 20                                                    # bpm at which the longest notes must still ring
WARM = [(250, 2, 'low'), (3000, -3, 'high')]; WIDTH = .8        # tone: shelf Hz, dB; stereo width
ROOM = dict(rt=1.15, pre=.008, size=.8, bright=.9)
VOICE = [0, -.10, -.11, -.05]                                   # same as in the player
db = lambda x: 10 ** (x / 20)
d, src = Path(sys.argv[1]), Path(sys.argv[2])
s = json.loads((d / 'score.json').read_text())
LEN = s['length']

# which recording plays each key
have = {f.stem.upper(): f for f in (src / 'Samples').glob('*.flac')}
zone = {}
for i, l in enumerate(LAYERS):
    for a, b, r, n in re.findall(r'lokey=(\d+) hikey=(\d+) pitch_keycenter=(\d+).*?sample=(\S+ \S+)\.\$EXT', (src / 'Data' / f'{l}.txt').read_text()):
        for k in range(int(a), int(b) + 1): zone.setdefault((k, i), (int(r), have[n.upper()]))

# how loud each note can get (mirrors the player's dynamics), so only recordings that can sound are kept
LV = dict(ppp=.22, pp=.3, p=.42, mp=.54, mf=.66, f=.82, ff=.97, fff=1)
def curve(marks):
    pts, lv = [], .66; marks = sorted((m for m in marks if m['mark'] != 'legato'), key=lambda m: m['t'])
    for i, m in enumerate(marks):
        if m['mark'] in LV: lv = LV[m['mark']]; pts.append((m['t'], lv, 0)); continue
        nx = next((x for x in marks[i+1:] if x['mark'] in LV), None); up = m['mark'] in ('<', 'cresc')
        end = m.get('end') or (nx['t'] if nx else m['t'] + LEN * 2); to = min(1, max(.25, lv + (.16 if up else -.16)))
        if nx and nx['t'] <= end + LEN and (LV[nx['mark']] > lv if up else LV[nx['mark']] < lv): to = LV[nx['mark']]
        pts += [(m['t'], lv, 0), (end, to, 1)]; lv = to
    return pts
def level(pts, t):
    v, pv = .66, None
    for q in pts:
        if q[0] > t + 1e-6: return pv[1] + (q[1] - pv[1]) * (t - pv[0]) / (q[0] - pv[0]) if q[2] and pv else v
        v, pv = q[1], q
    return v
need = {}
for p, info in s['parts'].items():
    pts = curve(s['dynamics'][p])
    for k in info['staves']:
        for i, m in enumerate(s['measures']):
            for e in m['staves'][k]:
                for base in (level(pts, i * LEN + e['t']), .66):
                    v = base + VOICE[list(s['staves']).index(k)] + (.1 if 'accent' in e['art'] else 0)
                    lo, hi = [next(j for j, t in enumerate(TOP) if x < t) for x in (max(.2, v - .20), min(1.05, v + .12))]
                    for n in e['midi']:
                        for l in range(lo, hi + 1): need[zone[n, l][0], l] = max(need.get((zone[n, l][0], l), 0), e['d'])
files = {(r, l): f for (k, l), (r, f) in zone.items()}

def pcm(f):
    raw = subprocess.run([FF, '-v', 'error', '-i', str(f), '-f', 'f32le', '-ac', '2', '-ar', str(SR), '-'], capture_output=True, check=True).stdout
    return np.frombuffer(raw, np.float32).reshape(-1, 2)
def mp3(x, q='4'):
    pk = np.abs(x).max()
    r = subprocess.run([FF, '-v', 'error', '-f', 'f32le', '-ac', '2', '-ar', str(SR), '-i', '-', '-c:a', 'libmp3lame', '-q:a', q, '-f', 'mp3', '-'], input=(x * .89 / pk).astype(np.float32).tobytes(), capture_output=True, check=True).stdout
    return base64.b64encode(r).decode(), 20 * np.log10(pk / .89)
def loud(x): return 10 * np.log10((x[:int(.4 * SR)] ** 2).mean())
def shelf(x, f, g, kind): return x + (db(g) - 1) * sosfilt(butter(1, f, kind, fs=SR, output='sos'), x, axis=0)
def cut(key):
    x = pcm(files[key]); a = np.abs(x).max(1); on = int(np.argmax(a > .03 * a.max())); x = x[max(0, on - 150):]
    ld = loud(x); x = x[:int((need[key] * 60 / SLOWEST + .5) * SR)]
    x = sosfilt(butter(2, 28, 'high', fs=SR, output='sos'), x, axis=0)
    for q in WARM: x = shelf(x, *q)
    m, sd = x.mean(1), (x[:, 0] - x[:, 1]) / 2 * WIDTH; x = np.stack([m + sd, m - sd], 1)
    env = np.sqrt(np.convolve((x ** 2).mean(1), np.ones(4800) / 4800, 'same')); quiet = np.nonzero(env > env.max() * db(-46))[0]
    x = x[:quiet[-1] + 9600]                                    # stop where the string has died away
    x[:96] *= np.linspace(0, 1, 96)[:, None]; k = min(len(x), int(.6 * SR)); x[-k:] *= (np.cos(np.linspace(0, np.pi, k))[:, None] + 1) / 2
    return key, ld, len(x) / SR, *mp3(x)
with ThreadPoolExecutor(4) as ex: res = list(ex.map(cut, sorted(need)))
clips = []
for l in range(4):
    allk = sorted({k for k in files if k[1] == l and 30 <= k[0] <= 90})
    with ThreadPoolExecutor(4) as ex: ld = np.array(list(ex.map(lambda k: loud(pcm(files[k])[max(0, int(np.argmax(np.abs(pcm(files[k])).max(1) > .03 * np.abs(pcm(files[k])).max())) - 150):]), allk)))
    w = np.polyfit([k[0] for k in allk], ld, 2); mid = np.polyval(w, 60)
    for (r, q), y, sec, data, g in res:                         # keep the piano's own bass/treble balance, even out odd notes
        if q == l: clips.append(dict(r=r, l=l, g=round(float(g + (np.polyval(w, r) - y) * .6 - mid), 2), d=data))

def room(rt, pre, size, bright, rng=np.random.default_rng(2)):
    n = int(SR * rt * 1.2); t = np.arange(n) / SR; o = np.zeros((n, 2))
    edges = [60, 180, 400, 900, 2000, 4000, 7500, 14000]; dec = [1.1, 1.1, 1.05, 1, .88, .68 * bright, .45 * bright]; lv = [.8, 1, 1, .95, .8, .55 * bright, .28 * bright]
    for c in (0, 1):
        for i in range(7): o[:, c] += lv[i] * sosfilt(butter(2, edges[i:i+2], 'band', fs=SR, output='sos'), rng.normal(0, 1, n)) * np.exp(-6.9 * t / (rt * dec[i]))
        o[:, c] *= 1 - np.exp(-t / (.018 * size))
        for j in range(14):                                     # early reflections
            q = int(SR * size * (.009 + .0052 * j + rng.uniform(0, .004))); o[q:q+24, c] += rng.choice([-1, 1]) * 2.2 * np.exp(-j * .16) * np.hanning(24)
    return o / np.sqrt((o ** 2).sum(0))
ir, ig = mp3(room(ROOM['rt'], ROOM['pre'], ROOM['size'], ROOM['bright']), '2')
zones = [[k, l, zone[k, l][0]] for k in sorted({n for m in s['measures'] for v in m['staves'].values() for e in v for n in e['midi']}) for l in range(4)]
(d / 'piano.json').write_text(json.dumps(dict(zones=zones, room=dict(d=ir, g=round(float(ig), 2), pre=ROOM['pre']), clips=clips), separators=(',', ':')))
print(len(clips), 'clips', round(sum(r[2] for r in res)), 'seconds', round(sum(len(c['d']) for c in clips) / 1e6, 2), 'MB; room', len(ir) // 1000, 'KB')
