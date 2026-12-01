#!/usr/bin/env python3
"""Гради PDF белешки за одбрану из beleske.md (извоз Claude документа)."""
import re, subprocess, json, os
from pathlib import Path
D = Path(__file__).resolve().parent
OUT = D / "Milica Pesic - Kouzova teorema - beleske za odbranu.pdf"
md = (D / "beleske.md").read_text(encoding="utf-8")
lines = md.split("\n")
# наслов + подназив уместо бајлајна (датум и аутор документа)
assert lines[0].startswith("# ") and "·" in lines[2]
lines[2] = "*Милица Пешић, 26/25 · Микроекономија · ментор проф. др Владимир Радивојевић*"
md = "\n".join(lines)
md = re.sub(r"```latex\n(.*?)\n```", lambda m: "$$\n" + m.group(1) + "\n$$", md, flags=re.S)
body = subprocess.run(["pandoc", "-f", "markdown+tex_math_dollars", "-t", "html5", "--mathml"],
                      input=md, capture_output=True, text=True, check=True).stdout
CSS = """
@page { size: A4; margin: 22mm 22mm 22mm 22mm; }
html { font-family: 'Liberation Serif', 'Times New Roman', serif; font-size: 12pt; color: #000; }
body { margin: 0; }
h1 { font-size: 18pt; margin: 0 0 4pt; }
h1 + p { color: #333; margin-bottom: 14pt; }
h2 { font-size: 14pt; margin: 18pt 0 8pt; padding-bottom: 3pt; border-bottom: 0.8pt solid #000; break-after: avoid; }
p, li { text-align: justify; line-height: 1.4; margin: 0 0 6pt 0; }
ol, ul { padding-left: 22pt; margin: 0 0 6pt 0; }
li > p:first-child { margin-bottom: 2pt; }
ol > li { break-inside: avoid; margin-bottom: 6pt; }
p:has(> math[display=block]) { text-align: center; margin: 8pt 0; }
math[display=block] { font-size: 13pt; }
table { border-collapse: collapse; width: 100%; margin: 8pt 0 10pt; font-size: 10.5pt; }
tr { break-inside: avoid; }
th, td { border: 0.6pt solid #000; padding: 3pt 5pt; vertical-align: top; text-align: left; line-height: 1.25; }
th { background: #e8e8e8; }
"""
(D / "_b.html").write_text(f'<!doctype html><html lang="sr-Cyrl"><head><meta charset="utf-8"><style>{CSS}</style></head><body>{body}</body></html>', encoding="utf-8")
node = r"""
const {chromium}=require('playwright');
(async()=>{const b=await chromium.launch();const p=await b.newPage();
await p.goto('file://'+process.argv[1],{waitUntil:'load'});
await p.pdf({path:process.argv[2],format:'A4',preferCSSPageSize:true,displayHeaderFooter:true,headerTemplate:'<div></div>',
 footerTemplate:'<div style="width:100%;text-align:center;font-family:Liberation Serif;font-size:10pt"><span class="pageNumber"></span> / <span class="totalPages"></span></div>',
 margin:{top:'22mm',bottom:'22mm',left:'22mm',right:'22mm'}});
await b.close();})();
"""
subprocess.run(["node", "-e", node, str(D/"_b.html"), str(OUT)], check=True, env={**os.environ, "NODE_PATH": "/opt/node22/lib/node_modules"})
(D / "_b.html").unlink()
print("OK", OUT)
