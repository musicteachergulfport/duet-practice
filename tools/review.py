#!/usr/bin/env python3
"""Side-by-side review PDF: each photographed system above its re-engraved transcription.

usage: review.py scores/<piece> photos_dir out.pdf
photos_dir holds 1.jpg, 2.jpg, ... ; pages.json gives each system's top/bottom pixel rows.
needs: pip install verovio cairosvg pillow
"""
import json, subprocess, sys, tempfile
from pathlib import Path
from PIL import Image, ImageDraw, ImageFont, ImageOps
d, photos, out = map(Path, sys.argv[1:4])
tmp = Path(tempfile.mkdtemp())
subprocess.run([sys.executable, str(Path(__file__).with_name('render.py')), str(d), str(tmp)], check=True)
score = json.loads((d / 'score.json').read_text()); pg = json.loads((d / 'pages.json').read_text())
x0, x1 = pg['x']; starts = [m for p in score['systems'] for m in p]; W = 1400
font = ImageFont.load_default(26); pages = []
for p, (ms, ys) in enumerate(zip(score['systems'], pg['systems']), 1):
    im = Image.open(photos / f'{p}.jpg').convert('L')
    for m, (a, b) in zip(ms, ys):
        i = starts.index(m); end = starts[i + 1] - 1 if i + 1 < len(starts) else len(score['measures'])
        c = ImageOps.autocontrast(im.crop((x0, a, x1, b)), cutoff=1)
        c = c.resize((W, int(c.height * W / c.width)), Image.LANCZOS)
        r = Image.open(tmp / f'm{m:03}.png').convert('L')
        o = Image.new('L', (W + 60, c.height + r.height + 130), 255); g = ImageDraw.Draw(o)
        g.text((30, 14), f'mm. {m}-{end}    photo, page {p}', fill=0, font=font); o.paste(c, (30, 52))
        g.text((30, c.height + 66), 'transcription', fill=0, font=font); o.paste(r, (30, c.height + 104)); pages.append(o)
pages[0].save(out, save_all=True, append_images=pages[1:], resolution=130, quality=80)
print(out, len(pages), 'pages')
