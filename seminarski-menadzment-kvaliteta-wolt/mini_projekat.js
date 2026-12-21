// Gradi Word dokument „Wolt mini projekat“ (lično iskustvo, latinica) iz licno_sadrzaj.js.
// A4, margine 2,5 cm, Times New Roman 12, prored 1, obostrano poravnanje.
// Upotreba: node mini_projekat.js <izlaz.docx>
const fs = require("fs");
const {
  Document, Packer, Paragraph, TextRun, AlignmentType, HeadingLevel, Table, TableRow, TableCell,
  WidthType, BorderStyle, ShadingType, Footer, PageNumber, LevelFormat, VerticalAlign,
} = require("docx");
const { meta, telo, izvori } = require("./licno_sadrzaj.js");

const out = process.argv[2] || "mini_projekat.docx";
const FONT = "Times New Roman";
const A4 = { width: 11906, height: 16838 };
const MARGIN = 1417;
const TEXT_W = A4.width - 2 * MARGIN;
const LINE = 240;

function runs(text, base = {}) {
  const r = [];
  text.split(/(\*\*[^*]+\*\*|\*[^*]+\*)/).forEach((part) => {
    if (!part) return;
    if (part.startsWith("**")) r.push(new TextRun({ text: part.slice(2, -2), bold: true, ...base }));
    else if (part.startsWith("*")) r.push(new TextRun({ text: part.slice(1, -1), italics: true, ...base }));
    else r.push(new TextRun({ text: part, ...base }));
  });
  return r;
}

const P = (text, opts = {}) => new Paragraph({
  alignment: AlignmentType.JUSTIFIED, spacing: { line: LINE, after: 120 }, ...opts, children: runs(text),
});

let listNo = 0;
const numberingConfig = [{
  reference: "bul",
  levels: [{ level: 0, format: LevelFormat.BULLET, text: "•", alignment: AlignmentType.LEFT,
    style: { paragraph: { indent: { left: 567, hanging: 284 } } } }],
}];
function numberedRef() {
  const ref = "num" + (++listNo);
  numberingConfig.push({ reference: ref, levels: [{ level: 0, format: LevelFormat.DECIMAL, text: "%1.",
    alignment: AlignmentType.LEFT, style: { paragraph: { indent: { left: 567, hanging: 340 } } } }] });
  return ref;
}

const border = { style: BorderStyle.SINGLE, size: 4, color: "808080" };
const borders = { top: border, bottom: border, left: border, right: border };
function cell(text, w, header = false) {
  return new TableCell({
    width: { size: w, type: WidthType.DXA }, borders, verticalAlign: VerticalAlign.CENTER,
    shading: header ? { fill: "D9D9D9", type: ShadingType.CLEAR, color: "auto" } : undefined,
    margins: { top: 50, bottom: 50, left: 90, right: 90 },
    children: [new Paragraph({ spacing: { line: LINE, after: 0 },
      alignment: header ? AlignmentType.CENTER : AlignmentType.LEFT,
      children: runs(text, { size: 22, bold: header || undefined }) })],
  });
}
function tabela(t) {
  const sir = t.sirine.map((s) => Math.round((s / 100) * TEXT_W));
  sir[sir.length - 1] = TEXT_W - sir.slice(0, -1).reduce((a, b) => a + b, 0);
  const naslov = new Paragraph({ keepNext: true, spacing: { before: 120, after: 80, line: LINE },
    children: [new TextRun({ text: t.naslov, bold: true })] });
  const tbl = new Table({
    width: { size: TEXT_W, type: WidthType.DXA }, columnWidths: sir,
    rows: [
      new TableRow({ tableHeader: true, cantSplit: true, children: t.zaglavlje.map((z, i) => cell(z, sir[i], true)) }),
      ...t.redovi.map((r) => new TableRow({ cantSplit: true, children: r.map((c, i) => cell(c, sir[i])) })),
    ],
  });
  return [naslov, tbl, new Paragraph({ spacing: { after: 120 }, children: [] })];
}

const deca = [];
// zaglavlje dokumenta
deca.push(new Paragraph({ alignment: AlignmentType.CENTER, spacing: { after: 120 },
  children: [new TextRun({ text: meta.predmet, bold: true, size: 26 })] }));
deca.push(new Paragraph({ alignment: AlignmentType.CENTER, spacing: { after: 240 },
  children: [new TextRun({ text: meta.naslov, bold: true, size: 28 })] }));
meta.podaci.forEach(([k, v]) => deca.push(new Paragraph({ spacing: { line: LINE, after: 60 },
  children: [new TextRun({ text: k + " ", bold: true }), new TextRun(v)] })));
deca.push(new Paragraph({ spacing: { after: 120 },
  border: { bottom: { style: BorderStyle.SINGLE, size: 6, color: "808080", space: 4 } }, children: [] }));

telo.forEach((b) => {
  if (b.h1) deca.push(new Paragraph({ heading: HeadingLevel.HEADING_1, children: [new TextRun(b.h1)] }));
  else if (b.h2) deca.push(new Paragraph({ heading: HeadingLevel.HEADING_2, children: [new TextRun(b.h2)] }));
  else if (b.p) deca.push(P(b.p));
  else if (b.list) {
    const ref = b.numbered ? numberedRef() : "bul";
    b.list.forEach((s, i) => deca.push(new Paragraph({
      numbering: { reference: ref, level: 0 }, alignment: AlignmentType.JUSTIFIED,
      spacing: { line: LINE, after: i === b.list.length - 1 ? 120 : 40 }, children: runs(s),
    })));
  } else if (b.tab) deca.push(...tabela(b.tab));
});

deca.push(new Paragraph({ heading: HeadingLevel.HEADING_1, children: [new TextRun("Izvori")] }));
const izvRef = numberedRef();
izvori.forEach((s) => deca.push(new Paragraph({ numbering: { reference: izvRef, level: 0 },
  alignment: AlignmentType.LEFT, spacing: { line: LINE, after: 60 }, children: runs(s) })));

const doc = new Document({
  creator: "Veljko Pavlović",
  title: meta.naslov,
  styles: {
    default: { document: { run: { font: FONT, size: 24 }, paragraph: { spacing: { line: LINE } } } },
    paragraphStyles: [
      { id: "Heading1", name: "Heading 1", basedOn: "Normal", next: "Normal", quickFormat: true,
        run: { font: FONT, size: 26, bold: true },
        paragraph: { spacing: { before: 300, after: 120, line: LINE }, keepNext: true, keepLines: true, outlineLevel: 0 } },
      { id: "Heading2", name: "Heading 2", basedOn: "Normal", next: "Normal", quickFormat: true,
        run: { font: FONT, size: 24, bold: true },
        paragraph: { spacing: { before: 200, after: 100, line: LINE }, keepNext: true, keepLines: true, outlineLevel: 1 } },
    ],
  },
  numbering: { config: numberingConfig },
  sections: [{
    properties: { page: { size: A4, margin: { top: MARGIN, bottom: MARGIN, left: MARGIN, right: MARGIN } } },
    footers: { default: new Footer({ children: [new Paragraph({ alignment: AlignmentType.CENTER,
      children: [new TextRun({ children: [PageNumber.CURRENT], size: 20 })] })] }) },
    children: deca,
  }],
});

Packer.toBuffer(doc).then((buf) => { fs.writeFileSync(out, buf); console.log("OK", out); });
