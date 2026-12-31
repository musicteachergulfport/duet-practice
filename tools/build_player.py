#!/usr/bin/env python3
"""Build the self-contained practice page for one piece.

usage: build_player.py scores/<piece> out.html      needs: pip install verovio
Run score.py and make_piano.py first. Limits: two parts of two staves each, no key signature in the left margin.
"""
import base64, xml.etree.ElementTree as ET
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
                   footer='none', mnumInterval=0, spacingStaff=7, spacingSystem=3, svgViewBox=True, spacingNonLinear=.6, spacingLinear=.22))
assert tk.loadData(xml)
svg = tk.renderToSVG(1)
svg = re.sub(r'<style.*?</style>|<desc>.*?</desc>', '', svg, flags=re.S)
# mark slurs, dynamics and text with their staff, so each takes its part's colour
mei, NS, X = ET.fromstring(tk.getMEI()), '{http://www.music-encoding.org/ns/mei}', '{http://www.w3.org/XML/1998/namespace}id'
home = {e.get(X): st.get('n') for st in mei.iter(NS + 'staff') for e in st.iter()}
for tag in ('slur', 'dynam', 'hairpin', 'dir'):
    for e in mei.iter(NS + tag):
        st = (e.get('staff') or home.get(e.get('startid', '')[1:]) or '').split(' ')[0]
        assert st, f'no staff for {tag} {e.get(X)}'
        svg, n = re.subn(r'(<g id="%s" class="[^"]*)"' % re.escape(e.get(X)), r'\1 on%s"' % st, svg)
        assert n, f'{tag} {e.get(X)} not drawn'
used = set(re.findall(r'href="#([^"]+)"', svg))
svg = re.sub(r' id="([^"]+)"', lambda m: m[0] if m[1] in used else '', svg)
svg = re.sub(r'>\s+<', '><', svg)

# playback data: per staff, per measure: [onset, length, [midi...], flags]
FL = dict(staccato=1, tenuto=2, accent=4); SLUR, LIFT = 8, 16      # LIFT: last note under a slur
state, meas = {k: False for k in s['staves']}, []
legato_from = {p: [x['t'] for x in v if x['mark'] == 'legato'] for p, v in s['dynamics'].items()}
for m in s['measures']:
    row = {}
    for k, ev in m['staves'].items():
        r = []
        for e in ev:
            if e['slurEnd']: state[k] = False
            if e['slurStart']: state[k] = True
            part = next(p for p, v in s['parts'].items() if k in v['staves'])
            leg = state[k] or (e['d'] <= .5 and not e['art'] and any(x <= (m['n'] - 1) * s['length'] + e['t'] for x in legato_from[part]))
            r.append([e['t'], e['d'], e['midi'], sum(FL[a] for a in e['art']) + (SLUR if leg else 0) + (LIFT if e['slurEnd'] and not e['slurStart'] else 0)])
        row[k] = r
    meas.append(dict(s=row, c=m['clefs']))
data = dict(title=s['title'], composer=s['composer'], meter=s['meter'], tempo=s['tempo'], length=s['length'], staves=s['staves'],
            parts=[dict(id=k, **v) for k, v in s['parts'].items()], measures=meas,
            dynamics={p: [x for x in v if x['mark'] != 'legato'] for p, v in s['dynamics'].items()},
            sections=s['sections'], systems=[n for pg in s['systems'] for n in pg], spots=s['spots'], key=re.sub(r'\W+', '-', d.name))
pj = json.loads((d / 'piano.json').read_text())
# a starter set first (every third recording, medium strength): enough to begin playing. The rest follow by strength.
starter = [c for c in pj['clips'] if c['l'] == 1][::3]
groups = [starter] + [[c for c in pj['clips'] if c['l'] == l and c not in starter] for l in (0, 2, 1, 3)]
dump = lambda x: json.dumps(x, separators=(',', ':'))
piano = '<script>duetRoom(%s,%s)</script>\n' % (dump(pj['zones']), dump(pj['room'])) + '\n'.join('<script>duetClips(%s)</script>' % dump(g) for g in groups[:2]) + '\n<script>duetDrums(' + (root / 'player/drums.json').read_text() + ')</script>\n' + '\n'.join('<script>duetClips(%s)</script>' % dump(g) for g in groups[2:])
page = (root / 'player/template.html').read_text()
# optional start-page pictures, one for each part: start-<part>.jpg in the score's folder
art = {k: base64.b64encode((d / f'start-{k}.jpg').read_bytes()).decode() for k in s['parts'] if (d / f'start-{k}.jpg').exists()}
page = page.replace('%%ARTS%%', ''.join(art)).replace('%%ART%%', ''.join('.pick [data-v=%s]{background:linear-gradient(#0000 45%%,#000c 80%%),url(data:image/jpeg;base64,%s)}\n' % (k, v) for k, v in art.items()))
for k, v in (('%%PIANO%%', piano), ('%%RHYTHMS%%', (root / 'player/rhythms.js').read_text()), ('%%LISTEN%%', (root / 'player/listen.js').read_text()), ('%%EAR%%', (root / 'player/ear.json').read_text()), ('%%CHECK%%', (root / 'player/check.js').read_text()), ('%%SPEED%%', (root / 'player/speed.js').read_text()), ('%%TITLE%%', s['title']), ('%%SVG%%', svg), ('%%DATA%%', json.dumps(data, separators=(',', ':')).replace('</', '<\\/'))):
    assert page.count(k) >= 1, k
    page = page.replace(k, v)
out.parent.mkdir(parents=True, exist_ok=True); out.write_text(page)
print(out, f'{len(page)/1e6:.2f} MB')
