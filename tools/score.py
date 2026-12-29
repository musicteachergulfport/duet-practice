#!/usr/bin/env python3
"""Parse and validate a score.txt, then write score.json and score.musicxml.

usage: score.py scores/<piece>      (see docs/FORMAT.md for the format)
Exits non-zero if any check fails.
"""
import json, re, sys
from fractions import Fraction as F
from pathlib import Path
from xml.sax.saxutils import escape

DUR = {'w': F(4), 'h': F(2), 'q': F(1), 'e': F(1, 2), 's': F(1, 4), 't': F(1, 8)}
TYPE = {'w': 'whole', 'h': 'half', 'q': 'quarter', 'e': 'eighth', 's': '16th', 't': '32nd'}
STEP = dict(C=0, D=2, E=4, F=5, G=7, A=9, B=11)
ALTER = {'': 0, '#': 1, 'b': -1, '##': 2, 'bb': -2}
ARTS = {"'": 'staccato', '_': 'tenuto', '>': 'accent'}
NOTE = re.compile(r'([A-G])(##|bb|#|b)?(\d)')
BODY = re.compile(r"(r|(?:[A-G](?:##|bb|#|b)?\d)+)([()'_>]*)$")
CLEFS = {'treble': ('G', 2), 'bass': ('F', 4), 'alto': ('C', 3), 'tenor': ('C', 4)}


def midi(p):
    s, a, o = NOTE.match(p).groups()
    return 12 * (int(o) + 1) + STEP[s] + ALTER[a or '']


def event(dur, dots, body, beam=None):
    m = BODY.match(body)
    if not m:
        raise ValueError(f'cannot read "{body}"')
    names = [] if m[1] == 'r' else [''.join(x) for x in NOTE.findall(m[1])]
    d = DUR[dur] * (F(3, 2) if dots else 1)
    return dict(d=d, type=TYPE[dur], dots=len(dots), notes=names, midi=[midi(n) for n in names],
                art=[ARTS[c] for c in m[2] if c in ARTS],
                slurStart='(' in m[2], slurEnd=')' in m[2], beam=beam)


def parse_staff(text, length):
    """-> events (with onset t in quarter notes), clef changes"""
    ev, clefs, t, beam = [], [], F(0), 0
    if text.strip() == 'R':
        return [dict(t=F(0), d=length, type='whole', dots=0, notes=[], midi=[], art=[],
                     slurStart=False, slurEnd=False, beam=None, full=True)], []
    toks = re.findall(r'clef:\w+|[a-z]\.?\[[^\]]*\](?:\*\d+)?|\S+', text)
    for tok in toks:
        if tok.startswith('clef:'):
            clefs.append(dict(t=t, clef=tok[5:])); assert tok[5:] in CLEFS, tok
            continue
        m = re.match(r'([whqest])(\.?)(\[.*?\]|[^*]+)(?:\*(\d+))?$', tok)
        if not m:
            raise ValueError(f'cannot read "{tok}"')
        for _ in range(int(m[4] or 1)):
            if m[3][0] == '[':
                beam += 1
                new = [event(m[1], m[2], b, beam) for b in m[3][1:-1].split()]
            else:
                new = [event(m[1], m[2], m[3])]
            for e in new:
                ev.append(dict(t=t, **e)); t += e['d']
    return ev, clefs


def load(path):
    s = dict(staves={}, parts={}, measures=[], dynamics={}, sections=[], spots=[])
    errs, cur, L = [], None, F(4)
    for ln, raw in enumerate(Path(path).read_text().splitlines(), 1):
        line = raw.strip()
        if not line or line.startswith('#'):
            continue
        try:
            if line[0] == '=':
                n = int(line[1:])
                if n != len(s['measures']) + 1:
                    errs.append(f'line {ln}: measure {n} out of order')
                cur = dict(n=n, staves={}, clefs={}); s['measures'].append(cur)
            elif cur is None:
                k, v = [x.strip() for x in line.split(':', 1)]
                if k.startswith('staff '):
                    name, clef = [x.strip() for x in v.rsplit(',', 1)]
                    s['staves'][k[6:]] = dict(name=name, clef=clef)
                elif k.startswith('part '):
                    name, st = [x.strip() for x in v.split('=')]
                    s['parts'][k[5:]] = dict(name=name, staves=st.split())
                    s['dynamics'][k[5:]] = []
                elif k.startswith('player '):
                    s['parts'][k[7:]]['player'] = v
                elif k in ('section', 'spot'):
                    a, name = v.split(' ', 1)
                    a, b = map(int, a.split('-'))
                    s[k + 's'].append(dict(start=a, end=b, name=name.strip()))
                elif k == 'systems':
                    s['systems'] = [[int(x) for x in p.split()] for p in v.split('|')]
                elif k == 'meter':
                    s['meter'] = [int(x) for x in v.split('/')]
                    L = F(4 * s['meter'][0], s['meter'][1])
                elif k in ('measures', 'tempo', 'key'):
                    s['declared' if k == 'measures' else k] = int(v)
                else:
                    s[k] = v
            else:
                k, v = line.split(' ', 1)
                if k[0] == 'D' and k[1:] in s['parts']:
                    for tok in v.split():
                        what, at = tok.split('@', 1)
                        a, _, b = at.partition(':')
                        beat = F(4, s['meter'][1])
                        def pos(x, m=n):
                            if '@' in x:
                                m, x = x.split('@')
                            return (int(m) - 1) * L + (F(x) - 1) * beat
                        d = dict(t=pos(a), mark=what)
                        if what in '<>':
                            end = b if '@' in b else None
                            d['end'] = pos(b.replace('@', '@', 1)) if end else pos(b)
                        s['dynamics'][k[1:]].append(d)
                elif k in s['staves']:
                    if k in cur['staves']:
                        errs.append(f'm{n} {k}: written twice')
                    cur['staves'][k], c = parse_staff(v, L)
                    if c:
                        cur['clefs'][k] = c
                else:
                    raise ValueError(f'unknown line "{k}"')
        except Exception as e:
            errs.append(f'line {ln}: {e}')
    s['length'] = L
    return s, errs


def validate(s):
    errs, checked = [], 0
    if len(s['measures']) != s.get('declared'):
        errs.append(f"{len(s['measures'])} measures, header says {s.get('declared')}")
    open_slur = {k: None for k in s['staves']}
    for m in s['measures']:
        for k in s['staves']:
            if k not in m['staves']:
                errs.append(f"m{m['n']} {k}: missing"); continue
            total = sum((e['d'] for e in m['staves'][k]), F(0)); checked += 1
            if total != s['length']:
                errs.append(f"m{m['n']} {k}: {float(total)} beats, expected {float(s['length'])}")
            for e in m['staves'][k]:
                if e['slurEnd']:
                    if open_slur[k] is None:
                        errs.append(f"m{m['n']} {k}: slur ends but never started")
                    open_slur[k] = None
                if e['slurStart']:
                    if open_slur[k]:
                        errs.append(f"m{m['n']} {k}: slur starts inside slur from m{open_slur[k]}")
                    open_slur[k] = m['n']
                if any(not 21 <= x <= 108 for x in e['midi']):
                    errs.append(f"m{m['n']} {k}: note off the keyboard")
                if e['midi'] and max(e['midi']) - min(e['midi']) > 16:
                    errs.append(f"m{m['n']} {k}: chord wider than a hand")
    for k, v in open_slur.items():
        if v:
            errs.append(f'm{v} {k}: slur never ends')
    return errs, checked


# ---------- MusicXML ----------
def musicxml(s):
    DIV = 24
    bpm = s.get('tempo', 120)
    key = s.get('key', 0)
    keyalt = {}
    for i, st in enumerate('FCGDAEB' if key > 0 else 'BEADGCF'):
        if i < abs(key):
            keyalt[st] = 1 if key > 0 else -1
    breaks = {x: i == 0 for pg in s.get('systems', []) for i, x in enumerate(pg)}
    out = ['<?xml version="1.0" encoding="UTF-8"?>', '<score-partwise version="3.1">',
           f"<work><work-title>{escape(s['title'])}</work-title></work>",
           f"<identification><creator type=\"composer\">{escape(s['composer'])}</creator></identification>", '<part-list>']
    for p, v in s['parts'].items():
        out.append(f'<score-part id="{p}"><part-name>{v["name"]}</part-name></score-part>')
    out.append('</part-list>')
    for p, v in s['parts'].items():
        out.append(f'<part id="{p}">')
        for m in s['measures']:
            n = m['n']; t0 = (n - 1) * s['length']
            out.append(f'<measure number="{n}">')
            if n in breaks and n > 1:
                out.append('<print new-page="yes"/>' if breaks[n] else '<print new-system="yes"/>')
            if n == 1:
                out.append(f'<attributes><divisions>{DIV}</divisions><key><fifths>{key}</fifths></key>'
                           f'<time><beats>{s["meter"][0]}</beats><beat-type>{s["meter"][1]}</beat-type></time><staves>{len(v["staves"])}</staves>')
                for i, k in enumerate(v['staves'], 1):
                    sg, l = CLEFS[s['staves'][k]['clef']]
                    out.append(f'<clef number="{i}"><sign>{sg}</sign><line>{l}</line></clef>')
                out.append('</attributes>')
            for d in s['dynamics'][p]:
                for t, kind in ((d['t'], 0), (d.get('end'), 1)):
                    if t is None: continue
                    last = kind and t == t0 + s['length']
                    if not (t0 <= t < t0 + s['length'] and not (kind and t == t0 and t0 > 0)) and not last: continue
                    if d['mark'] in '<>':
                        w = 'stop' if kind else ('crescendo' if d['mark'] == '<' else 'diminuendo')
                        x = f'<wedge type="{w}"/>'
                    elif not re.fullmatch('p+|f+|mp|mf|sfz?|fp', d['mark']):
                        w = d['mark'] + ('.' if d['mark'] in ('cresc', 'dim') else '')
                        x = f'<words font-style="italic">{w}</words>'
                    else:
                        x = f'<dynamics><{d["mark"]}/></dynamics>'
                    out.append(f'<direction placement="below"><direction-type>{x}</direction-type><offset>{int((t-t0)*DIV)}</offset><staff>1</staff></direction>')
            for i, k in enumerate(v['staves'], 1):
                if i > 1:
                    out.append(f'<backup><duration>{int(s["length"]*DIV)}</duration></backup>')
                state = {}
                evs = m['staves'][k]
                cl = {c['t']: c['clef'] for c in m['clefs'].get(k, [])}
                for j, e in enumerate(evs):
                    if e['t'] in cl:
                        sg, l = CLEFS[cl[e['t']]]
                        out.append(f'<attributes><clef number="{i}"><sign>{sg}</sign><line>{l}</line></clef></attributes>')
                    tail = f'<voice>{i}</voice><type>{e["type"]}</type>' + '<dot/>' * e['dots']
                    if not e['notes']:
                        full = e.get('full')
                        out.append(f'<note><rest{" measure=\"yes\"" if full else ""}/><duration>{int(e["d"]*DIV)}</duration><voice>{i}</voice>'
                                   + ('' if full else f'<type>{e["type"]}</type>') + f'<staff>{i}</staff></note>')
                        continue
                    for c, nm in enumerate(e['notes']):
                        st, a, o = NOTE.match(nm).groups(); a = ALTER[a or '']
                        acc = ''
                        if state.get((st, o), keyalt.get(st, 0)) != a:
                            acc = '<accidental>' + {0: 'natural', 1: 'sharp', -1: 'flat', 2: 'double-sharp', -2: 'flat-flat'}[a] + '</accidental>'
                            state[(st, o)] = a
                        beam = ''
                        if e['beam'] and c == 0:
                            grp = [x for x in evs if x['beam'] == e['beam']]
                            pos = [x['t'] for x in grp].index(e['t'])
                            w = 'begin' if pos == 0 else 'end' if pos == len(grp) - 1 else 'continue'
                            beam = ''.join(f'<beam number="{b}">{w}</beam>' for b in range(1, {'eighth': 1, '16th': 2, '32nd': 3}[e['type']] + 1))
                        nota = ''
                        if c == 0:
                            sl = (f'<slur type="stop" number="{i}"/>' if e['slurEnd'] else '') + (f'<slur type="start" number="{i}"/>' if e['slurStart'] else '')
                            ar = ''.join(f'<{x}/>' for x in e['art'])
                            nota = f'<notations>{sl}{"<articulations>"+ar+"</articulations>" if ar else ""}</notations>' if sl or ar else ''
                        alt = f'<alter>{a}</alter>' if a else ''
                        out.append(f'<note>{"<chord/>" if c else ""}<pitch><step>{st}</step>{alt}<octave>{o}</octave></pitch><duration>{int(e["d"]*DIV)}</duration>{tail}'
                                   .replace(f'<type>{e["type"]}</type>' + '<dot/>' * e['dots'], f'<type>{e["type"]}</type>' + '<dot/>' * e['dots'] + acc)
                                   + f'<staff>{i}</staff>{beam}{nota}</note>')
            if n == len(s['measures']):
                out.append('<barline location="right"><bar-style>light-heavy</bar-style></barline>')
            out.append('</measure>')
        out.append('</part>')
    out.append('</score-partwise>')
    return '\n'.join(out)


if __name__ == '__main__':
    d = Path(sys.argv[1])
    s, errs = load(d / 'score.txt')
    e2, checked = validate(s)
    errs += e2
    for e in errs:
        print('FAIL', e)
    if errs:
        sys.exit(f'{len(errs)} problem(s)')
    js = {k: v for k, v in s.items() if k != 'declared'}
    (d / 'score.json').write_text(json.dumps(js, default=float, separators=(',', ':')))
    (d / 'score.musicxml').write_text(musicxml(s))
    notes = sum(len(e['notes']) for m in s['measures'] for x in m['staves'].values() for e in x)
    print(f'OK: {len(s["measures"])} measures x {len(s["staves"])} staves = {checked} staff-measures, all {float(s["length"]):g} beats; {notes} notes; slurs paired')
