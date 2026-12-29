import verovio, re
from pathlib import Path
xml = Path('../scores/kozeluh-sonata-1/score.musicxml').read_text()
xml = re.sub(r'<print [^>]*/>', '', xml)
def svg(rng, w):
    tk = verovio.toolkit()
    tk.setOptions(dict(breaks='none', pageWidth=w, pageHeight=2000, adjustPageHeight=True, adjustPageWidth=False, scale=50, header='none', footer='none',
        mnumInterval=0, spacingStaff=7, spacingSystem=3, svgViewBox=True, pageMarginLeft=75, pageMarginRight=20, pageMarginTop=130, pageMarginBottom=30, spacingNonLinear=.6, spacingLinear=.3))
    tk.loadData(xml); tk.select({'measureRange': rng}); tk.redoLayout()
    return tk.renderToSVG(1).replace('Primo', '').replace('Secondo', '')
t = Path('template.html').read_text()
Path('mockup.html').write_text(t.replace('%%WIDE%%', svg('25-28', 2500)).replace('%%NARROW%%', svg('25-26', 1500)))
