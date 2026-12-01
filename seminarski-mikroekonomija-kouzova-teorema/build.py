#!/usr/bin/env python3
"""Гради PDF семинарског рада „Коузова теорема“ из rad.md (извоз Claude документа).
Формуле: pandoc --mathml; прелом: Chromium (Playwright); садржај са бројевима страна у два пролаза."""
import re, subprocess, json, base64, sys, os, html
from pathlib import Path
D = Path(__file__).resolve().parent
OUT = D / "Milica Pesic - Kouzova teorema.pdf"
md = (D / "rad.md").read_text(encoding="utf-8")
lines = md.split("\n")
start = lines.index("## 1. Увод")
body = "\n".join(lines[start:])

# формуле: ```latex блокови -> $$ ... $$
body = re.sub(r"```latex\n(.*?)\n```", lambda m: "$$\n" + m.group(1) + "\n$$", body, flags=re.S)

# литература: видљиве адресе уместо скривених линкова
head, lit = body.split("## Литература", 1)
out = []
for ln in lit.split("\n"):
    if re.match(r"^\d+\. ", ln):
        urls = re.findall(r"\]\((https?://[^)]+)\)", ln)
        ln = re.sub(r"\[Доступно на интернету\]\((https?://[^)]+)\)\.\s*", "", ln)
        ln = re.sub(r"\[([^\]]+)\]\((https?://[^)]+)\)", r"\1", ln)
        if urls:
            u = urls[0]
            if "Приступљено" in ln:
                ln = ln.replace("Приступљено", f"Доступно на: <{u}>. Приступљено", 1)
            else:
                ln = ln.rstrip() + f" Доступно на: <{u}>."
        ln = re.sub(r"\s{2,}", " ", ln)
    out.append(ln)
body = head + "## Литература" + "\n".join(out)

# нова страна пре закључка и литературе
body = body.replace("## 5. Закључак", '<div class="pb"></div>\n\n## 5. Закључак')
body = body.replace("## Литература", '<div class="pb"></div>\n\n## Литература')

toc = [(2 if l.startswith("### ") else 1, l.lstrip("#").strip()) for l in body.split("\n") if re.match(r"^#{2,3} ", l)]

html_body = subprocess.run(["pandoc", "-f", "markdown+tex_math_dollars", "-t", "html5", "--mathml"],
                           input=body, capture_output=True, text=True, check=True).stdout
# натписи табела
html_body = re.sub(r"<p>(Табела \d+\..*?)</p>", r'<p class="cap">\1</p>', html_body)

CSS = """
@page { size: A4; margin: 25mm; }
html { font-family: 'Liberation Serif', 'Times New Roman', serif; font-size: 12pt; color: #000; }
body { margin: 0; }
p, li { text-align: justify; line-height: 1.5; margin: 0 0 6pt 0; hyphens: auto; }
h2 { font-size: 14pt; margin: 18pt 0 9pt; break-after: avoid; }
h3 { font-size: 12pt; margin: 12pt 0 6pt; break-after: avoid; }
ul, ol { margin: 0 0 6pt 0; padding-left: 22pt; }
.pb { break-before: page; }
p:has(> math[display=block]) { text-align: center; margin: 8pt 0; }
math[display=block] { font-size: 13pt; }
table { border-collapse: collapse; width: 100%; margin: 10pt 0 4pt; font-size: 10.5pt; break-inside: avoid; }
th, td { border: 0.6pt solid #000; padding: 3pt 5pt; vertical-align: top; text-align: left; line-height: 1.25; }
th { background: #e8e8e8; font-weight: bold; }
p.cap { text-align: center; font-size: 11pt; font-style: italic; margin: 2pt 0 12pt; }
a { color: #000; text-decoration: none; word-break: break-all; }
.lit li { text-align: left; line-height: 1.3; margin-bottom: 6pt; }
.cover { height: 247mm; display: flex; flex-direction: column; align-items: center; text-align: center; }
.cover p { text-align: center; margin: 0; line-height: 1.3; }
.cover .logo { width: 55mm; margin: 8mm 0 8mm; }
.cover .b { font-weight: bold; }
.cover .rad { font-size: 18pt; font-weight: bold; margin-top: 22mm; }
.cover .tema { font-size: 14pt; font-weight: bold; margin-top: 6mm; padding: 0 8mm; }
.cover .ms { width: 100%; display: flex; justify-content: space-between; margin-top: auto; text-align: left; }
.cover .ms p { text-align: left; }
.cover .mesto { margin-top: 18mm; }
.toc h2 { margin-top: 0; }
.toc .e { display: flex; align-items: baseline; line-height: 1.5; }
.toc .e.l2 { padding-left: 12mm; }
.toc .e .t { flex: 0 1 auto; }
.toc .e .d { flex: 1 1 auto; border-bottom: 1pt dotted #000; margin: 0 4pt; transform: translateY(-3pt); }
.toc .e .n { flex: 0 0 auto; }
"""

def cover_toc(pages):
    c = f"""<div class="cover">
<img class="logo" src="data:image/png;base64,{base64.b64encode((D/'logo.png').read_bytes()).decode()}" alt="Лого Економског факултета">
<p class="b">УНИВЕРЗИТЕТ У ПРИШТИНИ</p><p class="b">СА ПРИВРЕМЕНИМ СЕДИШТЕМ У КОСОВСКОЈ МИТРОВИЦИ</p>
<p class="b" style="margin-top:2mm">ЕКОНОМСКИ ФАКУЛТЕТ</p>
<p style="margin-top:20mm">Предмет: Микроекономија</p>
<p class="rad">СЕМИНАРСКИ РАД</p>
<p class="tema">Коузова теорема – теоријске основе и емпиријска провера</p>
<div class="ms"><div><p>Ментор:</p><p>проф. др Владимир Радивојевић</p></div><div><p>Студент:</p><p>Милица Пешић, 26/25</p></div></div>
<p class="mesto">Косовска Митровица, новембар 2026. године</p>
</div>"""
    t = ['<div class="toc pb"><h2>Садржај</h2>']
    for lvl, txt in toc:
        t.append(f'<div class="e l{lvl}"><span class="t">{html.escape(txt)}</span><span class="d"></span><span class="n">{pages.get(txt, "")}</span></div>')
    t.append("</div>")
    return c + "\n".join(t)

def page(content):
    return f'<!doctype html><html lang="sr-Cyrl"><head><meta charset="utf-8"><style>{CSS}</style></head><body>{content}</body></html>'

html_body = html_body.replace("<ol>", '<ol class="lit">', 1) if False else html_body
# листа литературе = последња <ol>
i = html_body.rfind("<ol")
html_body = html_body[:i] + html_body[i:].replace("<ol", '<ol class="lit"', 1)

(D / "_body.html").write_text(page(html_body), encoding="utf-8")
node = r"""
const {chromium}=require('playwright');
(async()=>{const b=await chromium.launch();const p=await b.newPage();
for (const [src,dst,num] of JSON.parse(process.argv[1])) {
 await p.goto('file://'+src,{waitUntil:'load'});
 await p.pdf({path:dst,format:'A4',preferCSSPageSize:true,displayHeaderFooter:num,
  headerTemplate:'<div></div>',
  footerTemplate:'<div style="width:100%;text-align:center;font-family:Liberation Serif;font-size:10pt"><span class="pageNumber"></span></div>',
  margin:{top:'25mm',bottom:'25mm',left:'25mm',right:'25mm'}});
}
await b.close();})();
"""
def render(jobs):
    subprocess.run(["node", "-e", node, json.dumps(jobs)], check=True, env={**os.environ, "NODE_PATH": "/opt/node22/lib/node_modules"})

render([[str(D/"_body.html"), str(D/"_body.pdf"), True]])
# бројеви страна наслова из првог пролаза
import pypdf
r = pypdf.PdfReader(str(D/"_body.pdf"))
norm = lambda s: re.sub(r"\s+", " ", s).strip()
pages = {}
for idx, pg in enumerate(r.pages, start=1):
    txt = norm(subprocess.run(["pdftotext", "-f", str(idx), "-l", str(idx), "-layout", str(D/"_body.pdf"), "-"], capture_output=True, text=True).stdout)
    for _, h in toc:
        if h not in pages and norm(h)[:28] in txt:
            pages[h] = idx
missing = [h for _, h in toc if h not in pages]
if missing: print("НИЈЕ НАЂЕНО:", missing, file=sys.stderr)
(D / "_front.html").write_text(page(cover_toc(pages)), encoding="utf-8")
render([[str(D/"_front.html"), str(D/"_front.pdf"), False]])
w = pypdf.PdfWriter()
for f in ["_front.pdf", "_body.pdf"]:
    for pg in pypdf.PdfReader(str(D/f)).pages: w.add_page(pg)
w.add_metadata({"/Title": "Коузова теорема – теоријске основе и емпиријска провера", "/Author": "Милица Пешић"})
with open(OUT, "wb") as fh: w.write(fh)
for f in ["_front.pdf", "_body.pdf", "_front.html", "_body.html"]: (D/f).unlink()
print("OK", OUT, len(pypdf.PdfReader(str(OUT)).pages), "страна;", json.dumps(pages, ensure_ascii=False))
