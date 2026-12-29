#!/usr/bin/env python3
"""Engrave score.musicxml with the same system breaks as the source: one PNG per system.

usage: render.py scores/<piece> outdir        needs: pip install verovio cairosvg
"""
import sys, json
from pathlib import Path
import verovio, cairosvg
d, out = Path(sys.argv[1]), Path(sys.argv[2]); out.mkdir(parents=True, exist_ok=True)
xml = (d / 'score.musicxml').read_text().replace('new-system="yes"', 'new-page="yes"')
tk = verovio.toolkit()
tk.setOptions(dict(breaks='encoded', pageWidth=2300, pageHeight=2000, adjustPageHeight=True, scale=60, header='none',
                   footer='none', mnumInterval=1, spacingStaff=8, spacingSystem=4, pageMarginLeft=30, pageMarginRight=30, justifyVertically=False))
assert tk.loadData(xml)
starts = [m for p in json.loads((d / 'score.json').read_text())['systems'] for m in p]
assert tk.getPageCount() == len(starts), (tk.getPageCount(), len(starts))
for i, m in enumerate(starts, 1):
    cairosvg.svg2png(bytestring=tk.renderToSVG(i).encode(), write_to=str(out / f'm{m:03}.png'), background_color='white', output_width=1400)
print(len(starts), 'systems rendered')
