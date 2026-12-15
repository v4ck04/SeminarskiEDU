#!/usr/bin/env python3
"""Pravi Word fajl seminarskog rada po šablonu „Uputstvo za izradu projektnih radova“ (PMF, Kosovska Mitrovica),
ćirilicom: prored 1,15, 6 pt posle pasusa, uvlačenje 1,27 cm, Word Equation formule sa brojem desno,
kod u fontu Consolas 9 pt, literatura po IEEE stilu [n].

Upotreba:
  python3 gradi.py sablon.docx meta.json tekst.txt izlaz.docx [strane.json]

tekst.txt je jednostavan markup (blokovi odvojeni praznim redom):
  # NASLOV          Heading1 (nova strana, ulazi u sadržaj)
  #- NASLOV         Heading1 bez nove strane
  #* NASLOV         naslov kao Heading1, ali ne ulazi u sadržaj
  ## Naslov         Heading2
  ### Naslov        Heading3
  !toc / !lof / !lot   sadržaj / popis slika / popis tabela
  !fig putanja | širina_cm | Slika X: naslov | Izvor: ...   (izvor nije obavezan)
  !tcap Tabela X: naslov      naslov tabele (iznad tabele)
  | a | b | c       redovi tabele (prvi red je zaglavlje); !widths 30,70 pre tabele
  !src Izvor: ...   izvor ispod tabele
  !plain tekst      pasus bez uvlačenja
  !center tekst     centriran pasus
  !lit tekst        stavka literature (prenosi se u originalu)
  !pb               prelom strane
  - stavka          lista sa tačkama (svaki red je stavka)
  !eq LaTeX | oznaka            izdvojena formula (Word Equation) sa brojem (n) desno
  !fig putanja | širina_cm | oznaka | naslov     slika sa automatskim brojem „Слика N.“
  !tab oznaka | naslov          naslov tabele sa automatskim brojem „Табела N.“ (tabela u sledećem bloku)
  !ref tekst        stavka literature [n]
  !ref{kljuc} tekst + {{c:kljuc}} u tekstu   literatura numerisana po prvom citiranju; @@LITERATURA@@ je mesto spiska
  ```               ograđen blok koda (Consolas 9 pt)
  inline: $LaTeX$ formula u tekstu; {{eq:oznaka}} {{sl:oznaka}} {{tb:oznaka}} brojevi
  + 1. stavka       stavka sa sopstvenom oznakom i visećim uvlačenjem
  inline: **podebljano**, *kurziv*, [[DOPUNITI: ...]] žuto
"""
import json, re, sys, zipfile, os, struct, subprocess
from xml.sax.saxutils import escape

SABLON, META, TEKST, IZLAZ = sys.argv[1:5]
STRANE = json.load(open(sys.argv[5])) if len(sys.argv) > 5 else {}
meta = json.load(open(META, encoding='utf-8'))
LANG = '<w:lang w:val="sr-Cyrl-RS"/>'

def esc(t):
    return escape(t)

fusnote = []
def runs(text, base='', size=None):
    """Pretvara inline markup u w:r elemente."""
    out = []
    sz = f'<w:sz w:val="{size}"/><w:szCs w:val="{size}"/>' if size else ''
    for part in re.split(r'(`[^`\n]+`|\$[^$\n]+?\$|\{\{fn:.+?\}\}|\*\*.+?\*\*|\[\[.+?\]\]|(?<![\w*])\*[^*\s][^*]*?\*(?![\w*]))', text):
        if not part:
            continue
        rpr = base
        hl = ''
        if len(part) > 2 and part.startswith('`') and part.endswith('`'):
            out.append(f'<w:r><w:rPr><w:rFonts w:ascii="Consolas" w:hAnsi="Consolas" w:cs="Consolas"/>{rpr}<w:sz w:val="21"/><w:szCs w:val="21"/><w:lang w:val="en-US"/></w:rPr><w:t xml:space="preserve">{esc(part[1:-1])}</w:t></w:r>'); continue
        if len(part) > 2 and part.startswith('$') and part.endswith('$'):
            out.append(matematika[('i', part[1:-1])]); continue
        if part.startswith('{{fn:') and part.endswith('}}'):
            fid = len(fusnote) + 1
            fusnote.append(part[5:-2].strip())
            out.append(f'<w:r><w:rPr><w:rStyle w:val="FootnoteReference"/>{LANG}</w:rPr><w:footnoteReference w:id="{fid}"/></w:r>'); continue
        if part.startswith('**') and part.endswith('**') and len(part) > 4:
            out.append(runs(part[2:-2], base + '<w:b/>', size)); continue
        elif part.startswith('[[') and part.endswith(']]'):
            part = '[' + part[2:-2] + ']'; hl = '<w:highlight w:val="yellow"/>'
        elif len(part) > 2 and part.startswith('*') and part.endswith('*'):
            part = part[1:-1]; rpr += '<w:i/>'
        out.append(f'<w:r><w:rPr>{rpr}{hl}{sz}{LANG}</w:rPr><w:t xml:space="preserve">{esc(part)}</w:t></w:r>')
    return ''.join(out)

BODY_PPR = '<w:spacing w:after="120" w:line="276" w:lineRule="auto"/><w:ind w:firstLine="720"/><w:jc w:val="both"/>'
matematika = {}

def para(text, ppr=BODY_PPR, rbase='', size=None):
    return f'<w:p><w:pPr>{ppr}</w:pPr>{runs(text, rbase, size)}</w:p>'

bm_id = [100]
def bookmark(name, inner):
    bm_id[0] += 1
    i = bm_id[0]
    return f'<w:bookmarkStart w:id="{i}" w:name="{name}"/>{inner}<w:bookmarkEnd w:id="{i}"/>'

# ---------- slike ----------
images = []  # (rid, target, src)
doc_pr = [10]
def image_xml(path, width_cm):
    from PIL import Image
    im = Image.open(path)
    w, h = im.size
    cx = int(width_cm * 360000)
    cy = int(cx * h / w)
    max_cy = int(19.5 * 360000)
    if cy > max_cy:
        cy = max_cy; cx = int(cy * w / h)
    rid = f'rIdImg{len(images)+1}'
    target = f'media/prevod{len(images)+1}{os.path.splitext(path)[1].lower()}'
    images.append((rid, target, path))
    doc_pr[0] += 1
    n = doc_pr[0]
    return (f'<w:r><w:rPr>{LANG}</w:rPr><w:drawing><wp:inline distT="0" distB="0" distL="0" distR="0">'
            f'<wp:extent cx="{cx}" cy="{cy}"/><wp:docPr id="{n}" name="Slika {n}"/>'
            f'<wp:cNvGraphicFramePr><a:graphicFrameLocks xmlns:a="http://schemas.openxmlformats.org/drawingml/2006/main" noChangeAspect="1"/></wp:cNvGraphicFramePr>'
            f'<a:graphic xmlns:a="http://schemas.openxmlformats.org/drawingml/2006/main"><a:graphicData uri="http://schemas.openxmlformats.org/drawingml/2006/picture">'
            f'<pic:pic xmlns:pic="http://schemas.openxmlformats.org/drawingml/2006/picture"><pic:nvPicPr><pic:cNvPr id="{n}" name="Slika {n}"/><pic:cNvPicPr/></pic:nvPicPr>'
            f'<pic:blipFill><a:blip r:embed="{rid}"/><a:stretch><a:fillRect/></a:stretch></pic:blipFill>'
            f'<pic:spPr><a:xfrm><a:off x="0" y="0"/><a:ext cx="{cx}" cy="{cy}"/></a:xfrm><a:prstGeom prst="rect"><a:avLst/></a:prstGeom></pic:spPr></pic:pic>'
            f'</a:graphicData></a:graphic></wp:inline></w:drawing></w:r>')

CAP_PPR = '<w:keepLines/><w:spacing w:before="60" w:after="120" w:line="240" w:lineRule="auto"/><w:ind w:firstLine="0"/><w:jc w:val="center"/>'
CAP_R = '<w:i/>'

# ---------- tabele ----------
def table_xml(rows, widths=None, hsz=None):
    ncol = max(len(r) for r in rows)
    total = 9360
    if widths:
        s = sum(widths); ws = [int(total * x / s) for x in widths]
    else:
        ws = [total // ncol] * ncol
    b = '<w:tblBorders>' + ''.join(f'<w:{e} w:val="single" w:sz="4" w:space="0" w:color="000000"/>' for e in ['top','left','bottom','right','insideH','insideV']) + '</w:tblBorders>'
    x = [f'<w:tbl><w:tblPr><w:tblW w:w="{total}" w:type="dxa"/><w:jc w:val="center"/>{b}<w:tblLayout w:type="fixed"/><w:tblCellMar><w:left w:w="80" w:type="dxa"/><w:right w:w="80" w:type="dxa"/></w:tblCellMar></w:tblPr><w:tblGrid>']
    x += [f'<w:gridCol w:w="{w}"/>' for w in ws]
    x.append('</w:tblGrid>')
    for ri, r in enumerate(rows):
        r = r + [''] * (ncol - len(r))
        trpr = '<w:trPr><w:cantSplit/><w:tblHeader/></w:trPr>' if ri == 0 else '<w:trPr><w:cantSplit/></w:trPr>'
        x.append(f'<w:tr>{trpr}')
        for ci, c in enumerate(r):
            shade = '<w:shd w:val="clear" w:color="auto" w:fill="D9D9D9"/>' if ri == 0 else ''
            x.append(f'<w:tc><w:tcPr><w:tcW w:w="{ws[ci]}" w:type="dxa"/>{shade}<w:vAlign w:val="center"/></w:tcPr>')
            lines = c.split('<br>') if c else ['']
            kn = '<w:keepNext/>' if len(rows) <= 15 and ri < len(rows) - 1 else ''
            for ln in lines:
                x.append(para(ln.strip(), kn + '<w:spacing w:before="20" w:after="20" w:line="240" w:lineRule="auto"/><w:ind w:firstLine="0"/><w:jc w:val="center"/>',
                              '<w:b/>' if ri == 0 else '', hsz if ri == 0 else None))
            x.append('</w:tc>')
        x.append('</w:tr>')
    x.append('</w:tbl>')
    # mali razmak ispod tabele
    x.append('<w:p><w:pPr><w:spacing w:before="0" w:after="0" w:line="160" w:lineRule="exact"/><w:ind w:firstLine="0"/></w:pPr></w:p>')
    return ''.join(x)

# ---------- parsiranje teksta ----------
src = open(TEKST, encoding='utf-8').read()

# ---------- listing: @@LISTING@@ -> sve datoteke iz meta['listing'] ----------
if '@@LISTING@@' in src:
    L = meta['listing']
    delovi = []
    for ime in L['datoteke']:
        txt = open(os.path.join(L['folder'], ime), encoding='utf-8').read().rstrip('\n')
        delovi.append(f'!dat **{L.get("naslov", "Датотека")} {ime}**\n\n```\n{txt}\n```')
    src = src.replace('@@LISTING@@', '\n\n'.join(delovi))

# ---------- ograđeni blokovi koda ----------
kod = []
def _kod(m):
    kod.append(m.group(1).replace('\t', '    '))
    return f'\n\n@@KOD{len(kod)-1}@@\n\n'
src = re.sub(r'^```[^\n]*\n(.*?)\n```[ \t]*$', _kod, src, flags=re.S | re.M)

# ---------- automatsko numerisanje formula, slika i tabela ----------
brojevi = {}
for kind, pat in (('eq', r'^!eq\{([\w-]+)\}'), ('sl', r'^!fig [^|]*\|[^|]*\|\s*([\w-]+)\s*\|'), ('tb', r'^!tab\s+([\w-]+)\s*\|')):
    for i, lab in enumerate(re.findall(pat, src, re.M), 1):
        if (kind, lab) in brojevi:
            raise SystemExit('Dupla oznaka: ' + lab)
        brojevi[(kind, lab)] = i
def _broj(m):
    k = (m.group(1), m.group(2))
    if k not in brojevi:
        raise SystemExit('Nepoznata oznaka: ' + m.group(0))
    return str(brojevi[k])
src = re.sub(r'\{\{(eq|sl|tb):([\w-]+)\}\}', _broj, src)

# ---------- citati: {{c:kljuc}} -> broj po redosledu prvog pojavljivanja, !ref{kljuc} stavke ----------
cit = {}
for k in re.findall(r'\{\{c:([\w-]+)\}\}', src):
    cit.setdefault(k, len(cit) + 1)
refs = dict(re.findall(r'^!ref\{([\w-]+)\}\s+(.+)$', src, re.M))
if set(refs) != set(cit):
    raise SystemExit(f'Citati bez stavke: {sorted(set(cit) - set(refs))}; stavke bez citata: {sorted(set(refs) - set(cit))}')
if refs:
    src = re.sub(r'^!ref\{[\w-]+\}\s+.+\n?', '', src, flags=re.M)
    src = src.replace('@@LITERATURA@@', '\n'.join('!ref ' + refs[k] for k in sorted(cit, key=cit.get)))
src = re.sub(r'\{\{c:([\w-]+)\}\}', lambda m: str(cit[m.group(1)]), src)

# ---------- formule: LaTeX -> Word Equation (OMML) preko pandoc-a ----------
snips = [('d', m) for m in re.findall(r'^!eq\{[\w-]+\}\s+(.+)$', src, re.M)]
snips += [('i', m) for m in re.findall(r'\$([^$\n]+?)\$', src)]
snips = list(dict.fromkeys(snips))
if snips:
    tmp = IZLAZ + '.mat'
    open(tmp + '.md', 'w', encoding='utf-8').write('\n\n'.join(('$$' + l + '$$') if k == 'd' else ('$' + l + '$') for k, l in snips) + '\n')
    subprocess.run(['pandoc', tmp + '.md', '-f', 'markdown', '-o', tmp + '.docx'], check=True)
    xm = zipfile.ZipFile(tmp + '.docx').read('word/document.xml').decode('utf-8')
    pars = re.findall(r'<w:p>.*?</w:p>', xm, re.S)
    if len(pars) != len(snips):
        raise SystemExit(f'pandoc: {len(pars)} pasusa za {len(snips)} formula')
    for (k, l), pp in zip(snips, pars):
        pat = r'<m:oMathPara>.*</m:oMathPara>' if k == 'd' else r'<m:oMath>.*</m:oMath>'
        mm = re.search(pat, pp, re.S)
        if not mm:
            raise SystemExit('pandoc nije preveo formulu: ' + l)
        om = mm.group(0).replace(' />', '/>')
        # redosled elemenata u m:dPr po šemi: begChr, sepChr, endChr, grow, shp, ctrlPr
        def _dpr(md):
            parts = re.findall(r'(<m:(\w+)[^>]*/>|<m:(\w+)[^>]*>.*?</m:\3>)', md.group(1))
            red = ['begChr', 'sepChr', 'endChr', 'grow', 'shp', 'ctrlPr']
            parts.sort(key=lambda t: red.index(t[1] or t[2]))
            return '<m:dPr>' + ''.join(t[0] for t in parts) + '</m:dPr>'
        om = re.sub(r'<m:dPr>(.*?)</m:dPr>', _dpr, om)
        # m:mcPr: count pre mcJc; m:rPr: scr pre sty (redosled po šemi)
        om = re.sub(r'(<m:mcJc [^>]*/>)(<m:count [^>]*/>)', r'\2\1', om)
        om = re.sub(r'(<m:sty [^>]*/>)(<m:scr [^>]*/>)', r'\2\1', om)
        om = re.sub(r'(<m:nor/>)<m:sty [^>]*/>', r'\1', om)   # nor i sty se po šemi isključuju
        om = re.sub(r'<m:t>(\s[^<]*|[^<]*\s)</m:t>', r'<m:t xml:space="preserve">\1</m:t>', om)   # razmaci u tekstu formule
        matematika[(k, l)] = om
    os.remove(tmp + '.md'); os.remove(tmp + '.docx')

def eq_block(latex, n):
    nb = ''.join(f'<w:{e} w:val="nil"/>' for e in ['top', 'left', 'bottom', 'right', 'insideH', 'insideV'])
    cell = lambda w, inner, jc: (f'<w:tc><w:tcPr><w:tcW w:w="{w}" w:type="dxa"/><w:vAlign w:val="center"/></w:tcPr>'
                                 f'<w:p><w:pPr><w:keepNext/><w:spacing w:before="60" w:after="60" w:line="240" w:lineRule="auto"/><w:ind w:firstLine="0"/><w:jc w:val="{jc}"/></w:pPr>{inner}</w:p></w:tc>')
    return (f'<w:tbl><w:tblPr><w:tblW w:w="9360" w:type="dxa"/><w:jc w:val="center"/><w:tblBorders>{nb}</w:tblBorders><w:tblLayout w:type="fixed"/>'
            f'<w:tblCellMar><w:left w:w="0" w:type="dxa"/><w:right w:w="0" w:type="dxa"/></w:tblCellMar><w:tblLook w:val="0000" w:firstRow="0" w:lastRow="0" w:firstColumn="0" w:lastColumn="0" w:noHBand="1" w:noVBand="1"/></w:tblPr>'
            f'<w:tblGrid><w:gridCol w:w="936"/><w:gridCol w:w="7488"/><w:gridCol w:w="936"/></w:tblGrid><w:tr><w:trPr><w:cantSplit/></w:trPr>'
            + cell(936, '', 'left') + cell(7488, matematika[('d', latex)], 'center') + cell(936, runs(f'({n})'), 'right')
            + '</w:tr></w:tbl>'
            '<w:p><w:pPr><w:spacing w:before="0" w:after="0" w:line="120" w:lineRule="exact"/><w:ind w:firstLine="0"/></w:pPr></w:p>')

KOD_RPR = '<w:rFonts w:ascii="Consolas" w:hAnsi="Consolas" w:eastAsia="Consolas" w:cs="Consolas"/><w:noProof/><w:sz w:val="18"/><w:szCs w:val="18"/><w:lang w:val="en-US"/>'
def code_block(text):
    lines = text.split('\n')
    x = []
    keep = len(lines) <= 25
    for i, ln in enumerate(lines):
        bef = 120 if i == 0 else 0
        aft = 160 if i == len(lines) - 1 else 0
        kn = '<w:keepNext/>' if keep and i < len(lines) - 1 else ''
        r = f'<w:r><w:rPr>{KOD_RPR}</w:rPr><w:t xml:space="preserve">{esc(ln)}</w:t></w:r>' if ln else ''
        x.append(f'<w:p><w:pPr>{kn}<w:spacing w:before="{bef}" w:after="{aft}" w:line="240" w:lineRule="auto"/><w:ind w:left="0" w:firstLine="0"/><w:jc w:val="left"/><w:rPr>{KOD_RPR}</w:rPr></w:pPr>{r}</w:p>')
    return ''.join(x)
blocks = [b.strip('\n') for b in re.split(r'\n\s*\n', src) if b.strip()]

body = []
toc_items = []   # (level, text, bm)
figs = []        # (text, bm)
tabs = []
placeholders = {}
seq = {'h': 0, 'f': 0, 't': 0, 'r': 0}
pending_widths = None
pending_hsz = None

def page_of(bm):
    return str(STRANE.get(bm, ''))

def heading(level, text, newpage=True, intoc=True):
    seq['h'] += 1
    bm = f'_Toc{seq["h"]:04d}'
    if intoc:
        toc_items.append((level, text, bm))
    style = {1: 'Heading1', 2: 'Heading2', 3: 'Heading3'}[level]
    ppr = f'<w:pStyle w:val="{style}"/>'
    if level == 1 and newpage:
        ppr += '<w:pageBreakBefore/>'
    if not intoc:
        ppr += '<w:outlineLvl w:val="9"/>'
    body.append(f'<w:p><w:pPr>{ppr}</w:pPr>{bookmark(bm, runs(text))}</w:p>')
    # zapamti za traženje strane
    placeholders[bm] = text

for b in blocks:
    first = b.split('\n', 1)[0]
    if first.startswith('### '):
        heading(3, first[4:].strip())
    elif first.startswith('## '):
        heading(2, first[3:].strip())
    elif first.startswith('#* '):
        heading(1, first[3:].strip(), True, False)
    elif first.startswith('#- '):
        heading(1, first[3:].strip(), False)
    elif first.startswith('# '):
        heading(1, first[2:].strip())
    elif first.startswith('@@KOD'):
        body.append(code_block(kod[int(first[5:-2])]))
    elif first.startswith('!eq{'):
        for ln in b.split('\n'):
            m = re.match(r'!eq\{([\w-]+)\}\s+(.+)$', ln)
            body.append(eq_block(m.group(2), brojevi[('eq', m.group(1))]))
    elif first.startswith('!ref '):
        for ln in b.split('\n'):
            t = ln[5:] if ln.startswith('!ref ') else ln
            seq['r'] += 1
            p = (f'<w:p><w:pPr><w:tabs><w:tab w:val="left" w:pos="567"/></w:tabs><w:spacing w:after="120" w:line="276" w:lineRule="auto"/>'
                 f'<w:ind w:left="567" w:hanging="567"/><w:jc w:val="left"/></w:pPr>{runs("[%d]" % seq["r"])}<w:r><w:tab/></w:r>{runs(t.strip())}</w:p>')
            body.append(p.replace(LANG, '<w:lang w:val="en-US"/>'))
    elif first.startswith('!tab '):
        lab, _, cap = first[5:].partition('|')
        cap = f'Табела {brojevi[("tb", lab.strip())]}. ' + cap.strip()
        seq['t'] += 1
        bm = f'_Tab{seq["t"]:03d}'
        tabs.append((cap, bm)); placeholders[bm] = cap
        body.append(f'<w:p><w:pPr><w:pStyle w:val="TabelaNaslov"/><w:keepNext/><w:keepLines/><w:spacing w:before="200" w:after="60" w:line="240" w:lineRule="auto"/><w:ind w:firstLine="0"/><w:jc w:val="center"/></w:pPr>{bookmark(bm, runs(cap, CAP_R, 22))}</w:p>')
    elif first in ('!toc', '!lof', '!lot'):
        body.append(f'@@{first[1:].upper()}@@')
    elif first == '!pb':
        body.append('<w:p><w:r><w:br w:type="page"/></w:r></w:p>')
    elif first.startswith('!fig '):
        parts = [p.strip() for p in first[5:].split('|')]
        path, wcm, lab, cap = parts[0], float(parts[1]), parts[2], parts[3]
        cap = f'Слика {brojevi[("sl", lab)]}. ' + cap
        for k, v in meta.get('putanje', {}).items():
            if path.startswith(k): path = v + path[len(k):]
        izvor = parts[4] if len(parts) > 4 else ''
        seq['f'] += 1
        bm = f'_Fig{seq["f"]:03d}'
        figs.append((cap, bm)); placeholders[bm] = cap
        body.append(f'<w:p><w:pPr><w:keepNext/><w:spacing w:before="120" w:after="0" w:line="240" w:lineRule="auto"/><w:ind w:firstLine="0"/><w:jc w:val="center"/></w:pPr>{image_xml(path, wcm)}</w:p>')
        body.append(f'<w:p><w:pPr><w:pStyle w:val="Caption"/>{"<w:keepNext/>" if izvor else ""}{CAP_PPR}</w:pPr>{bookmark(bm, runs(cap, CAP_R, 22))}</w:p>')
        if izvor:
            body.append(para(izvor, '<w:spacing w:after="200" w:line="240" w:lineRule="auto"/><w:ind w:firstLine="0"/><w:jc w:val="center"/>', CAP_R, 22))
    elif first.startswith('!tcap '):
        cap = first[6:].strip()
        seq['t'] += 1
        bm = f'_Tab{seq["t"]:03d}'
        tabs.append((cap, bm)); placeholders[bm] = cap
        body.append(f'<w:p><w:pPr><w:pStyle w:val="TabelaNaslov"/><w:keepNext/><w:keepLines/><w:spacing w:before="200" w:after="60" w:line="240" w:lineRule="auto"/><w:ind w:firstLine="0"/><w:jc w:val="center"/></w:pPr>{bookmark(bm, runs(cap, CAP_R, 22))}</w:p>')
        rest = b.split('\n')[1:]
        if rest:
            blocks_rest = '\n'.join(rest)
            raise SystemExit('Posle !tcap tabela mora biti u novom bloku: ' + cap)
    elif first.startswith('!widths '):
        wspec, _, hs = first[8:].partition(';')
        pending_widths = [float(x) for x in wspec.split(',')]
        pending_hsz = int(hs) if hs.strip() else None
        rest = b.split('\n')[1:]
        if rest and rest[0].startswith('|'):
            rows = [[c.strip() for c in ln.strip().strip('|').split('|')] for ln in rest]
            body.append(table_xml(rows, pending_widths, pending_hsz)); pending_widths = None; pending_hsz = None
    elif first.startswith('|'):
        rows = [[c.strip() for c in ln.strip().strip('|').split('|')] for ln in b.split('\n')]
        body.append(table_xml(rows, pending_widths, pending_hsz)); pending_widths = None; pending_hsz = None
    elif first.startswith('!src '):
        body.append(para(b[5:].replace('\n', ' '), '<w:spacing w:before="60" w:after="200" w:line="240" w:lineRule="auto"/><w:ind w:firstLine="0"/><w:jc w:val="center"/>', CAP_R, 22))
    elif first.startswith('!lit '):
        for ln in b.split('\n'):
            t = ln[5:] if ln.startswith('!lit ') else ln
            body.append(para(t.strip(), '<w:spacing w:after="120" w:line="240" w:lineRule="auto"/><w:ind w:left="567" w:hanging="567"/><w:jc w:val="left"/>'))
    elif first.startswith('!dat '):
        body.append(para(first[5:].strip(), '<w:keepNext/><w:spacing w:before="240" w:after="0" w:line="240" w:lineRule="auto"/><w:ind w:firstLine="0"/><w:jc w:val="left"/>'))
    elif first.startswith('!plain '):
        for ln in b.split('\n'):
            t = ln[7:] if ln.startswith('!plain ') else ln
            body.append(para(t.strip(), '<w:spacing w:after="120" w:line="240" w:lineRule="auto"/><w:ind w:firstLine="0"/><w:jc w:val="both"/>'))
    elif first.startswith('!left '):
        for ln in b.split('\n'):
            t = ln[6:] if ln.startswith('!left ') else ln
            body.append(para(t.strip(), '<w:keepNext/><w:spacing w:after="60" w:line="240" w:lineRule="auto"/><w:ind w:firstLine="0"/><w:jc w:val="left"/>'))
        body[-1] = body[-1].replace('<w:keepNext/><w:spacing w:after="60"', '<w:spacing w:after="200"', 1)
    elif first.startswith('!abbr '):
        for ln in b.split('\n'):
            t = ln[6:] if ln.startswith('!abbr ') else ln
            body.append(para(t.strip(), '<w:spacing w:after="60" w:line="240" w:lineRule="auto"/><w:ind w:left="1418" w:hanging="1418"/><w:jc w:val="left"/>'))
    elif first.startswith('!center '):
        body.append(para(b[8:].replace('\n', ' '), '<w:spacing w:after="120" w:line="240" w:lineRule="auto"/><w:ind w:firstLine="0"/><w:jc w:val="center"/>'))
    elif first.startswith('- '):
        items = re.split(r'\n(?=- |  - )', b)
        for it in items:
            if it.startswith('  - '):
                t = it[4:].replace('\n', ' ').strip()
                body.append(para(t, '<w:numPr><w:ilvl w:val="1"/><w:numId w:val="90"/></w:numPr><w:spacing w:after="60" w:line="276" w:lineRule="auto"/><w:ind w:left="1440" w:hanging="360"/><w:jc w:val="both"/>'))
                continue
            t = it[2:].replace('\n', ' ').strip()
            body.append(para(t, '<w:numPr><w:ilvl w:val="0"/><w:numId w:val="90"/></w:numPr><w:spacing w:after="60" w:line="276" w:lineRule="auto"/><w:ind w:left="1080" w:hanging="360"/><w:jc w:val="both"/>'))
        body[-1] = body[-1].replace('<w:spacing w:after="60"', '<w:spacing w:after="120"', 1)
    elif first.startswith('+ '):
        items = re.split(r'\n(?=\+ )', b)
        for it in items:
            t = it[2:].replace('\n', ' ').strip()
            lab, _, rest = t.partition(' ')
            body.append(f'<w:p><w:pPr><w:tabs><w:tab w:val="left" w:pos="1080"/></w:tabs><w:spacing w:after="60" w:line="276" w:lineRule="auto"/><w:ind w:left="1080" w:hanging="360"/><w:jc w:val="both"/></w:pPr>{runs(lab)}<w:r><w:tab/></w:r>{runs(rest)}</w:p>')
        body[-1] = body[-1].replace('<w:spacing w:after="60"', '<w:spacing w:after="120"', 1)
    else:
        if first.startswith('!'):
            raise SystemExit('Nepoznata komanda: ' + first[:40])
        body.append(para(b.replace('\n', ' ')))

# ---------- sadržaj i popisi ----------
def toc_entry(style, text, bm, field_start='', field_end='', ind=None):
    pg = page_of(bm) or '0'
    ps = f'<w:pStyle w:val="{style}"/>' if style else ''
    return (f'<w:p><w:pPr>{ps}<w:tabs><w:tab w:val="right" w:leader="dot" w:pos="9350"/></w:tabs>'
            f'<w:spacing w:after="{40 if len(toc_items) > 32 else 60}" w:line="240" w:lineRule="auto"/>{ind or ""}<w:jc w:val="left"/></w:pPr>{field_start}'
            f'<w:hyperlink w:anchor="{bm}" w:history="1">{runs(text)}<w:r><w:rPr><w:webHidden/></w:rPr><w:tab/></w:r>'
            f'<w:r><w:rPr><w:webHidden/></w:rPr><w:fldChar w:fldCharType="begin"/></w:r><w:r><w:rPr><w:webHidden/></w:rPr><w:instrText xml:space="preserve"> PAGEREF {bm} \\h </w:instrText></w:r>'
            f'<w:r><w:rPr><w:webHidden/></w:rPr><w:fldChar w:fldCharType="separate"/></w:r><w:r><w:rPr><w:webHidden/></w:rPr><w:t>{pg}</w:t></w:r>'
            f'<w:r><w:rPr><w:webHidden/></w:rPr><w:fldChar w:fldCharType="end"/></w:r></w:hyperlink>{field_end}</w:p>')

FS = lambda instr: (f'<w:r><w:fldChar w:fldCharType="begin"/></w:r><w:r><w:instrText xml:space="preserve"> {instr} </w:instrText></w:r>'
                    f'<w:r><w:fldChar w:fldCharType="separate"/></w:r>')
FE = '<w:r><w:fldChar w:fldCharType="end"/></w:r>'

def toc_block():
    x = [f'<w:p><w:pPr><w:pStyle w:val="TOCHeading"/><w:pageBreakBefore/><w:spacing w:before="0" w:after="240"/></w:pPr>'
         f'<w:r><w:rPr><w:rFonts w:ascii="Times New Roman" w:hAnsi="Times New Roman" w:cs="Times New Roman"/>{LANG}</w:rPr><w:t>{esc(meta["sadrzaj"])}</w:t></w:r></w:p>']
    n = len(toc_items)
    for i, (lvl, text, bm) in enumerate(toc_items):
        st = f'TOC{lvl}'
        ind = {1: '<w:ind w:left="0" w:firstLine="0"/>', 2: '<w:ind w:left="240" w:firstLine="0"/>', 3: '<w:ind w:left="480" w:firstLine="0"/>'}[lvl]
        x.append(toc_entry(st, text, bm, FS('TOC \\o "1-3" \\h \\z \\u') if i == 0 else '', FE if i == n - 1 else '', ind))
    return ''.join(x)

def list_block(title_key, items):
    x = []
    n = len(items)
    sty_name = 'Caption' if title_key == 'lof' else 'Naslov tabele'
    for i, (text, bm) in enumerate(items):
        x.append(toc_entry(None, text, bm, FS(f'TOC \\h \\z \\t "{sty_name},1"') if i == 0 else '', FE if i == n - 1 else '',
                           ind='<w:ind w:left="0" w:firstLine="0"/>'))
    return ''.join(x)

out_body = []
for el in body:
    if el == '@@TOC@@':
        out_body.append(toc_block())
    elif el == '@@LOF@@':
        out_body.append(list_block('lof', figs))
    elif el == '@@LOT@@':
        out_body.append(list_block('lot', tabs))
    else:
        out_body.append(el)

# ---------- naslovna strana (iz šablona, latinica) ----------
z = zipfile.ZipFile(SABLON)
doc = z.read('word/document.xml').decode('utf-8')
bstart = doc.index('<w:body>') + len('<w:body>')
toc_head = doc.index('<w:pStyle w:val="TOCHeading"/>')
p_start = doc.rindex('<w:p ', 0, toc_head)
sdt = doc.rfind('<w:sdt>', 0, p_start)
if sdt != -1 and '</w:sdt>' not in doc[sdt:p_start]:
    p_start = sdt
title_xml = doc[bstart:p_start]
sect = re.search(r'<w:sectPr.*</w:sectPr>', doc, re.S).group(0)

def set_text(xml, old_pattern, new):
    """Zamenjuje tekst jednog pasusa (spaja sve w:t u prvi)."""
    m = None
    for pm in re.finditer(r'<w:p[ >].*?</w:p>', xml, re.S):
        t = ''.join(re.findall(r'<w:t[^>]*>([^<]*)</w:t>', pm.group(0)))
        if t.strip() == old_pattern:
            m = pm; break
    if not m:
        raise SystemExit('Nije nađen tekst u šablonu: ' + old_pattern)
    p = m.group(0)
    ts = list(re.finditer(r'<w:t[^>]*>[^<]*</w:t>', p))
    newp = p[:ts[0].start()] + f'<w:t xml:space="preserve">{esc(new)}</w:t>' + p[ts[0].end():]
    first_end = newp.index('</w:t>') + 6
    tail = re.sub(r'<w:t[^>]*>[^<]*</w:t>', '', newp[first_end:])
    newp = newp[:first_end] + tail
    newp = newp.replace('<w:bookmarkStart w:id="0" w:name="_GoBack"/><w:bookmarkEnd w:id="0"/>', '')
    return xml[:m.start()] + newp + xml[m.end():]

T = meta['naslovna']
for old, key in [('УНИВЕРЗИТЕТ У ПРИШТИНИ', 'univerzitet'), ('ПРИРОДНО-МАТЕМАТИЧКИ ФАКУЛТЕТ', 'fakultet'),
                 ('Одсек за информатику', 'odsek'), ('НАСЛОВ ПРОЈЕКТНОГ ЗАДАТКА', 'naslov'),
                 ('Пројектни задатак: Предмет из ког се пројекат реализује', 'zadatak'), ('Ментор:', 'mentor_l'),
                 ('др Име и Презиме, звање', 'mentor'), ('Кандидат:', 'kandidat_l'),
                 ('Име Средње слово. Презиме', 'kandidat'), ('Косовска Митровица, децембар 2026. године', 'mesto')]:
    title_xml = set_text(title_xml, old, T[key])

# predmet sa žutim poljem, ako je zadat kao [[...]]
if '[[' in T['zadatak']:
    m = re.search(r'<w:t xml:space="preserve">' + re.escape(esc(T['zadatak'])) + '</w:t>', title_xml)
    pre, _, ph = T['zadatak'].partition('[[')
    ph = '[' + ph.rstrip(']') + ']'
    r_end = title_xml.index('</w:r>', m.end()) + 6
    r_start = title_xml.rindex('<w:r>', 0, m.start())
    run = title_xml[r_start:r_end]
    rpr = re.search(r'<w:rPr>(.*?)</w:rPr>', run).group(1)
    new = (f'<w:r><w:rPr>{rpr}</w:rPr><w:t xml:space="preserve">{esc(pre)}</w:t></w:r>'
           f'<w:r><w:rPr>{rpr}<w:highlight w:val="yellow"/></w:rPr><w:t xml:space="preserve">{esc(ph)}</w:t></w:r>')
    title_xml = title_xml[:r_start] + new + title_xml[r_end:]

# napomena o originalu ispod naslova zadatka
orig = T.get('original') or []
if orig or T.get('ukloni_prazne'):
    key = esc(T['zadatak'].split('[[')[0])
    k = title_xml.index(key)
    pend = title_xml.index('</w:p>', k) + 6
    note = ''.join(f'<w:p><w:pPr><w:spacing w:before="{240 if i == 0 else 0}" w:after="0"/><w:ind w:firstLine="0"/><w:jc w:val="center"/></w:pPr>{runs(ln, "<w:i/>", 22)}</w:p>' for i, ln in enumerate(orig))
    rest = title_xml[pend:]
    # ukloni prazne redove ispod, da naslovna ostane na jednoj strani
    removed = 0
    while removed < T.get('ukloni_prazne', len(orig) + 1):
        m = re.match(r'\s*(<w:p[ >](?:(?!</w:p>).)*?</w:p>)', rest, re.S)
        if not m or re.search(r'<w:t[ >]', m.group(1)):
            break
        rest = rest[m.end():]
        removed += 1
    title_xml = title_xml[:pend] + note + rest


new_body = title_xml + ''.join(out_body) + sect
new_doc = doc[:bstart] + new_body + '</w:body></w:document>'

# ---------- ostali delovi paketa ----------
files = {n: z.read(n) for n in z.namelist()}
files['word/document.xml'] = new_doc.encode('utf-8')

rels = files['word/_rels/document.xml.rels'].decode('utf-8')
rels = rels.replace('</Relationships>', ''.join(
    f'<Relationship Id="{rid}" Type="http://schemas.openxmlformats.org/officeDocument/2006/relationships/image" Target="{t}"/>'
    for rid, t, _ in images) + '</Relationships>')
files['word/_rels/document.xml.rels'] = rels.encode('utf-8')
for rid, t, p in images:
    files['word/' + t] = open(p, 'rb').read()
ct = files['[Content_Types].xml'].decode('utf-8')
if 'Extension="jpg"' not in ct:
    ct = ct.replace('<Default Extension="png"', '<Default Extension="jpg" ContentType="image/jpeg"/><Default Extension="jpeg" ContentType="image/jpeg"/><Default Extension="png"')
files['[Content_Types].xml'] = ct.encode('utf-8')

# zaglavlje: ime i broj indeksa
if fusnote:
    fn = files['word/footnotes.xml'].decode('utf-8')
    body_fn = ''.join(
        f'<w:footnote w:id="{i}"><w:p><w:pPr><w:pStyle w:val="FootnoteText"/><w:spacing w:after="0" w:line="240" w:lineRule="auto"/><w:ind w:firstLine="0"/><w:jc w:val="both"/></w:pPr>'
        f'<w:r><w:rPr><w:rStyle w:val="FootnoteReference"/>{LANG}</w:rPr><w:footnoteRef/></w:r><w:r><w:rPr>{LANG}</w:rPr><w:t xml:space="preserve"> </w:t></w:r>{runs(t, "", 20)}</w:p></w:footnote>'
        for i, t in enumerate(fusnote, 1))
    fn = fn.replace('</w:footnotes>', body_fn + '</w:footnotes>')
    files['word/footnotes.xml'] = fn.encode('utf-8')
hdr = files['word/header1.xml'].decode('utf-8')
p0 = hdr.index('<w:p '); p1 = hdr.index('</w:p>') + 6
H = meta['zaglavlje']
hp = ('<w:p><w:pPr><w:pStyle w:val="Header"/><w:tabs><w:tab w:val="clear" w:pos="4680"/><w:tab w:val="clear" w:pos="9360"/><w:tab w:val="right" w:pos="9360"/></w:tabs><w:ind w:firstLine="0"/></w:pPr>'
      + runs(H['levo'], '<w:b/><w:i/>') + '<w:r><w:rPr><w:b/><w:i/></w:rPr><w:tab/></w:r>' + runs(H['desno'], '<w:b/><w:i/>') + '</w:p>')
files['word/header1.xml'] = (hdr[:p0] + hp + hdr[p1:]).encode('utf-8')

# stil Heading3 i TOC3, ako ne postoje
sty = files['word/styles.xml'].decode('utf-8')
if 'w:styleId="Heading3"' not in sty:
    sty = sty.replace('</w:styles>',
        '<w:style w:type="paragraph" w:styleId="Heading3"><w:name w:val="heading 3"/><w:basedOn w:val="Normal"/><w:next w:val="Normal"/><w:uiPriority w:val="9"/><w:unhideWhenUsed/><w:qFormat/>'
        '<w:pPr><w:keepNext/><w:keepLines/><w:spacing w:before="240" w:after="240" w:line="276" w:lineRule="auto"/><w:ind w:firstLine="0"/><w:jc w:val="left"/><w:outlineLvl w:val="2"/></w:pPr>'
        '<w:rPr><w:b/><w:sz w:val="24"/><w:szCs w:val="24"/></w:rPr></w:style>'
        '<w:style w:type="paragraph" w:styleId="TOC3"><w:name w:val="toc 3"/><w:basedOn w:val="Normal"/><w:next w:val="Normal"/><w:uiPriority w:val="39"/><w:unhideWhenUsed/>'
        '<w:pPr><w:spacing w:after="100"/><w:ind w:left="480"/></w:pPr></w:style></w:styles>')
if 'w:styleId="Caption"' not in sty:
    cap_style = ('<w:pPr><w:spacing w:before="60" w:after="120" w:line="240" w:lineRule="auto"/><w:ind w:firstLine="0"/><w:jc w:val="center"/></w:pPr>'
                 '<w:rPr><w:i/><w:sz w:val="22"/><w:szCs w:val="22"/></w:rPr>')
    sty = sty.replace('</w:styles>',
        f'<w:style w:type="paragraph" w:styleId="Caption"><w:name w:val="caption"/><w:basedOn w:val="Normal"/><w:next w:val="Normal"/><w:uiPriority w:val="35"/><w:unhideWhenUsed/><w:qFormat/>{cap_style}</w:style>'
        f'<w:style w:type="paragraph" w:customStyle="1" w:styleId="TabelaNaslov"><w:name w:val="Naslov tabele"/><w:basedOn w:val="Normal"/><w:next w:val="Normal"/><w:qFormat/>{cap_style}</w:style></w:styles>')
files['word/styles.xml'] = sty.encode('utf-8')

# lista sa tačkama (numId 90)
num = files['word/numbering.xml'].decode('utf-8')
if 'w:abstractNumId="90"' not in num:
    absn = ('<w:abstractNum w:abstractNumId="90"><w:multiLevelType w:val="hybridMultilevel"/><w:lvl w:ilvl="0"><w:start w:val="1"/><w:numFmt w:val="bullet"/>'
            '<w:lvlText w:val=""/><w:lvlJc w:val="left"/><w:pPr><w:ind w:left="1080" w:hanging="360"/></w:pPr><w:rPr><w:rFonts w:ascii="Symbol" w:hAnsi="Symbol" w:hint="default"/></w:rPr></w:lvl>'
            '<w:lvl w:ilvl="1"><w:start w:val="1"/><w:numFmt w:val="bullet"/><w:lvlText w:val="‒"/><w:lvlJc w:val="left"/><w:pPr><w:ind w:left="1440" w:hanging="360"/></w:pPr><w:rPr><w:rFonts w:ascii="Times New Roman" w:hAnsi="Times New Roman" w:hint="default"/></w:rPr></w:lvl></w:abstractNum>')
    first_num = num.index('<w:num ')
    num = num[:first_num] + absn + num[first_num:]
    num = num.replace('</w:numbering>', '<w:num w:numId="90"><w:abstractNumId w:val="90"/></w:num></w:numbering>')
files['word/numbering.xml'] = num.encode('utf-8')

core = files['docProps/core.xml'].decode('utf-8')
core = re.sub(r'<dc:title>.*?</dc:title>|<dc:title/>', '', core)
core = re.sub(r'<dc:creator>.*?</dc:creator>', f'<dc:creator>{esc(meta["autor"])}</dc:creator>', core)
core = re.sub(r'<cp:lastModifiedBy>.*?</cp:lastModifiedBy>', f'<cp:lastModifiedBy>{esc(meta["autor"])}</cp:lastModifiedBy>', core)
core = core.replace('</cp:coreProperties>', f'<dc:title>{esc(meta["naslov_dok"])}</dc:title></cp:coreProperties>')
files['docProps/core.xml'] = core.encode('utf-8')

with zipfile.ZipFile(IZLAZ, 'w', zipfile.ZIP_DEFLATED) as zo:
    names = list(z.namelist()) + ['word/' + t for _, t, _ in images]
    for n in names:
        zo.writestr(n, files[n])

json.dump({'stavke': placeholders, 'redosled': [bm for _, _, bm in toc_items] + [bm for _, bm in figs] + [bm for _, bm in tabs]},
          open(IZLAZ + '.mesta.json', 'w', encoding='utf-8'), ensure_ascii=False, indent=0)
print('OK', IZLAZ, 'naslova:', len(toc_items), 'slika:', len(figs), 'tabela:', len(tabs))
