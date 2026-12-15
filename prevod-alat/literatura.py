#!/usr/bin/env python3
"""Prenosi spisak literature iz originalnog PDF-a bez prevoda, sa kurzivom kao u originalu.
Upotreba: python3 -I literatura.py rad.pdf prva_strana poslednja_strana naslov_originala [kraj_teksta]
Ispisuje redove u formatu '!lit ...' za tekst.txt (kurziv kao *...*)."""
import re, sys
import pdfplumber
pdf, a, b, naslov = sys.argv[1], int(sys.argv[2]), int(sys.argv[3]), sys.argv[4]
kraj = sys.argv[5] if len(sys.argv) > 5 else None
lines = []
with pdfplumber.open(pdf) as d:
    for pn in range(a - 1, b):
        page = d.pages[pn]
        words = page.extract_words(extra_attrs=['fontname', 'size'], keep_blank_chars=False, use_text_flow=True)
        # grupiši reči u redove po y
        rows = {}
        for w in words:
            key = round(w['top'] / 2)
            rows.setdefault(key, []).append(w)
        for key in sorted(rows):
            ws = sorted(rows[key], key=lambda w: w['x0'])
            lines.append(ws)
# izbaci brojeve strana i naslov
out = []
started = False
for ws in lines:
    text = ' '.join(w['text'] for w in ws)
    if not started:
        if text.strip() == naslov:
            started = True
        continue
    if kraj and text.strip().startswith(kraj):
        break
    if re.fullmatch(r'[0-9ivxlc]{1,4}', text.strip()):
        continue
    out.append(ws)
# odredi levu ivicu (početak stavke) - najčešći najmanji x0
xs = sorted(round(ws[0]['x0']) for ws in out)
left = xs[0]
entries = []
for ws in out:
    first_x = round(ws[0]['x0'])
    new = first_x <= left + 3
    toks = []
    prev_x1 = None
    for w in ws:
        it = 'Italic' in w['fontname'] or 'Oblique' in w['fontname'] or w['fontname'].endswith('-It')
        glue = prev_x1 is not None and w['x0'] - prev_x1 < 0.8
        toks.append([w['text'], it, glue])
        prev_x1 = w['x1']
    if new or not entries:
        entries.append(toks)
    else:
        prev = entries[-1]
        last = prev[-1][0]
        if (last.endswith('-') and re.search(r'https?://|doi', last)) or last.endswith('—'):
            # nastavak URL-a ili crta na kraju reda: spoji bez razmaka
            toks[0][2] = True
        prev.extend(toks)
for toks in entries:
    # spoji uzastopne kurzivne reči u jedan *...* segment, poštujući razmake iz originala
    s = ''
    cur_it = False
    for i, (t, it, glue) in enumerate(toks):
        sep = '' if (i == 0 or glue) else ' '
        if it and not cur_it:
            s += sep + '*' + t
        elif not it and cur_it:
            s = s + '*' + sep + t
        else:
            s += sep + t
        cur_it = it
    if cur_it:
        s += '*'
    s = re.sub(r'\*\*', '', s)
    print('!lit ' + s)
