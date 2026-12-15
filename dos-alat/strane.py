#!/usr/bin/env python3
"""Nalazi stranu na kojoj je svaki naslov, slika i tabela u PDF-u.
Upotreba: python3 strane.py rad.pdf rad.docx.mesta.json strane.json [prva_strana_pretrage]"""
import json, re, subprocess, sys
pdf, mesta, izlaz = sys.argv[1:4]
start = int(sys.argv[4]) if len(sys.argv) > 4 else 3
m = json.load(open(mesta, encoding='utf-8'))
n = int(re.search(r'Pages:\s+(\d+)', subprocess.run(['pdfinfo', pdf], capture_output=True, text=True).stdout).group(1))
def norm(t):
    t = re.sub(r'\*\*|\*|\[\[|\]\]', '', t)
    return re.sub(r'\s+', ' ', t).strip()
pages = {}
for i in range(1, n + 1):
    txt = subprocess.run(['pdftotext', '-f', str(i), '-l', str(i), pdf, '-'], capture_output=True, text=True).stdout
    lines = [norm(l) for l in txt.split('\n') if l.strip()]
    cands = set()
    for k in range(len(lines)):
        for span in (1, 2, 3, 4):
            cands.add(norm(' '.join(lines[k:k + span])))
    pages[i] = cands
res, missing = {}, []
groups = {'_Toc': [], '_Fig': [], '_Tab': []}
for bm in m['redosled']:
    groups[bm[:4]].append(bm)
for g, bms in groups.items():
    cur = start
    for bm in bms:
        target = norm(m['stavke'][bm].replace('`', ''))
        deo = '$' in target   # formula u natpisu: traži se samo tekst pre nje, kao početak reda
        if deo:
            target = norm(target.split('$')[0])
        found = None
        for p in range(cur, n + 1):
            if target in pages[p] or (deo and any(c.startswith(target) for c in pages[p])):
                found = p; break
        if found is None:
            missing.append((bm, target)); continue
        res[bm] = found; cur = found
json.dump(res, open(izlaz, 'w'), indent=0)
print('nađeno', len(res), 'od', len(m['redosled']), 'strana PDF-a:', n)
for bm, t in missing:
    print('NIJE NAĐENO:', bm, t[:80])
