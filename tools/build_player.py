#!/usr/bin/env python3
"""Build the self-contained practice page for one piece.

usage: build_player.py scores/<piece> out.html      needs: pip install verovio
Run score.py and make_piano.py first. Limits: two parts of two staves each, no key signature in the left margin.
"""
import json, re, sys
from pathlib import Path
import verovio
root = Path(__file__).resolve().parent.parent
d, out = Path(sys.argv[1]), Path(sys.argv[2])
s = json.loads((d / 'score.json').read_text())

# one endless line of music; the page shows a window of it
xml = re.sub(r'<print [^>]*/>', '', (d / 'score.musicxml').read_text())
tk = verovio.toolkit()
tk.setOptions(dict(breaks='none', pageWidth=60000, pageHeight=3000, adjustPageHeight=True, adjustPageWidth=True, scale=100, header='none',
                   footer='none', mnumInterval=0, spacingStaff=7, spacingSystem=3, svgViewBox=True, spacingNonLinear=.6, spacingLinear=.3))
assert tk.loadData(xml)
svg = tk.renderToSVG(1)
svg = re.sub(r'<style.*?</style>|<desc>.*?</desc>', '', svg, flags=re.S)
used = set(re.findall(r'href="#([^"]+)"', svg))
svg = re.sub(r' id="([^"]+)"', lambda m: m[0] if m[1] in used else '', svg)
svg = re.sub(r'>\s+<', '><', svg)

# playback data: per staff, per measure: [onset, length, [midi...], flags]
FL = dict(staccato=1, tenuto=2, accent=4); SLUR = 8
state, meas = {k: False for k in s['staves']}, []
legato_from = {p: [x['t'] for x in v if x['mark'] == 'legato'] for p, v in s['dynamics'].items()}
for m in s['measures']:
    row = {}
    for k, ev in m['staves'].items():
        r = []
        for e in ev:
            if e['slurEnd']: state[k] = False
            if e['slurStart']: state[k] = True
            r.append([e['t'], e['d'], e['midi'], sum(FL[a] for a in e['art']) + (SLUR if state[k] else 0)])
        row[k] = r
    meas.append(dict(s=row, c=m['clefs']))
data = dict(title=s['title'], composer=s['composer'], meter=s['meter'], tempo=s['tempo'], length=s['length'], staves=s['staves'],
            parts=[dict(id=k, **v) for k, v in s['parts'].items()], measures=meas,
            dynamics={p: [x for x in v if x['mark'] != 'legato'] for p, v in s['dynamics'].items()},
            sections=s['sections'], spots=s['spots'], key=re.sub(r'\W+', '-', d.name))
clips = json.loads((d / 'piano.json').read_text())   # medium strength first: enough to start playing
piano = '\n'.join('<script>duetClips(%s)</script>' % json.dumps([c for c in clips if c['l'] == l], separators=(',', ':')) for l in (1, 2, 0, 3))
page = (root / 'player/template.html').read_text()
for k, v in (('%%PIANO%%', piano), ('%%TITLE%%', s['title']), ('%%SVG%%', svg), ('%%DATA%%', json.dumps(data, separators=(',', ':')).replace('</', '<\\/'))):
    assert page.count(k) >= 1, k
    page = page.replace(k, v)
out.parent.mkdir(parents=True, exist_ok=True); out.write_text(page)
print(out, f'{len(page)/1e6:.2f} MB')
