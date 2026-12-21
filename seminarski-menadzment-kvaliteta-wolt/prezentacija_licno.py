# Usklađuje prezentaciju sa mini projektom „Wolt mini projekat“ (lično iskustvo, latinica).
# Ulaz je ranija prezentacija (ćirilica, faza 2 na osnovu recenzija), iz commita 749d423:
#   git show 749d423:"seminarski-menadzment-kvaliteta-wolt/Veljko Pavlovic - Wolt prezentacija.pptx" > stara.pptx
# Upotreba: python3 prezentacija_licno.py stara.pptx <dir_sa_slikama> <izlaz.pptx>
# Slike pravi prezentacija_licno_slike.py (+ ikonica LuShoppingBag.png).
import copy
import sys

from lxml import etree
from PIL import ImageFont
from pptx import Presentation
from pptx.dml.color import RGBColor
from pptx.enum.text import MSO_ANCHOR
from pptx.util import Emu, Inches, Pt

SRC, ASSETS, OUT = sys.argv[1], sys.argv[2], sys.argv[3]
E = 914400
A = "http://schemas.openxmlformats.org/drawingml/2006/main"
P = "http://schemas.openxmlformats.org/presentationml/2006/main"
R = "http://schemas.openxmlformats.org/officeDocument/2006/relationships"
NS = {"a": A, "p": P, "r": R}
FONT = "Inter"
LANG = "sr-Latn-RS"
INTER = {False: ImageFont.truetype("/usr/share/fonts/opentype/inter/Inter-Regular.otf", 1000),
         True: ImageFont.truetype("/usr/share/fonts/opentype/inter/Inter-Bold.otf", 1000)}
PROBLEMI = []


def q(tag):
    pre, name = tag.split(":")
    return "{%s}%s" % (NS[pre], name)


def width_in(text, size, bold=False):
    return INTER[bold].getlength(text) * size / 1000 / 72


def n_lines(text, size, w, bold=False):
    lines, cur = 1, ""
    for word in text.replace("**", "").split():
        t = (cur + " " + word).strip()
        if width_in(t, size, bold) <= w:
            cur = t
        else:
            lines, cur = lines + 1, word
    return lines


def fit(text, w, start, bold=True, minimum=10):
    s = start
    while s > minimum and width_in(text, s, bold) > w:
        s -= 1
    return s


def all_shapes(slide):
    out = []
    def walk(shs):
        for s in shs:
            out.append(s)
            if s.shape_type == 6:
                walk(s.shapes)
    walk(slide.shapes)
    return out


def by_name(slide, name, n=0):
    hits = [s for s in all_shapes(slide) if s.name == name]
    return hits[n]


def by_text(slide, start):
    hits = [s for s in all_shapes(slide) if s.has_text_frame and s.text_frame.text.strip().startswith(start)]
    if len(hits) != 1:
        raise KeyError(f"{start!r}: {len(hits)} oblika")
    return hits[0]


def geom(shape, x=None, y=None, w=None, h=None):
    if x is not None: shape.left = Emu(round(x * E))
    if y is not None: shape.top = Emu(round(y * E))
    if w is not None: shape.width = Emu(round(w * E))
    if h is not None: shape.height = Emu(round(h * E))


def remove(shape):
    el = shape._element
    el.getparent().remove(el)


def fix_rpr(rpr, bold=None, size=None, color=None):
    was_bold = False
    for tag in ("a:latin", "a:ea", "a:cs", "a:sym"):
        el = rpr.find(q(tag))
        if el is not None:
            if "Bold" in el.get("typeface", ""):
                was_bold = True
            el.set("typeface", FONT)
    if rpr.get("b") in ("true", "1"):
        was_bold = True
    b = was_bold if bold is None else bold
    if b:
        rpr.set("b", "1")
    elif "b" in rpr.attrib:
        del rpr.attrib["b"]
    rpr.set("lang", LANG)
    if size is not None:
        rpr.set("sz", str(round(size * 100)))
    if color is not None:
        fill_el = rpr.find(q("a:solidFill"))
        if fill_el is None:
            fill_el = etree.SubElement(rpr, q("a:solidFill"))
            rpr.insert(0, fill_el)
        for c in list(fill_el):
            fill_el.remove(c)
        etree.SubElement(fill_el, q("a:srgbClr")).set("val", color)


def fill(shape, paras, align=None):
    """paras: lista stavki; stavka je tekst (**podebljano**) ili (tekst, opcije: size, bold, color, bullet, before, lnf)."""
    body = shape._element.find(".//" + q("p:txBody"))
    ps = body.findall(q("a:p"))
    p0 = next((p for p in ps if p.find(q("a:r")) is not None), ps[0])
    ppr0 = p0.find(q("a:pPr"))
    r0 = p0.find(q("a:r"))
    rpr0 = r0.find(q("a:rPr")) if r0 is not None else etree.Element(q("a:rPr"))
    size0 = int(rpr0.get("sz", "1800")) / 100
    for p in ps:
        body.remove(p)
    for item in paras:
        text, o = (item, {}) if isinstance(item, str) else item
        size = o.get("size", size0)
        p = etree.SubElement(body, q("a:p"))
        ppr = copy.deepcopy(ppr0) if ppr0 is not None else etree.Element(q("a:pPr"))
        if align:
            ppr.set("algn", align)
        ln = ppr.find(q("a:lnSpc"))
        if ln is not None:
            pts = ln.find(q("a:spcPts"))
            if pts is not None:
                ratio = o.get("lnf", int(pts.get("val")) / 100 / size0)
                pts.set("val", str(round(size * ratio * 100)))
        for old in (ppr.findall(q("a:spcBef")) + ppr.findall(q("a:buChar")) + ppr.findall(q("a:buFont"))
                    + ppr.findall(q("a:buNone"))):
            ppr.remove(old)
        for k in ("marL", "indent"):
            if k in ppr.attrib and not o.get("bullet"):
                del ppr.attrib[k]
        if o.get("before"):
            sb = etree.Element(q("a:spcBef"))
            etree.SubElement(sb, q("a:spcPts")).set("val", str(round(o["before"] * 100)))
            ppr.insert(1 if ln is not None else 0, sb)
        if o.get("bullet"):
            ppr.set("marL", str(round(size * 1.25 * 12700)))
            ppr.set("indent", str(-round(size * 1.25 * 12700)))
            bf = etree.SubElement(ppr, q("a:buFont")); bf.set("typeface", "Arial")
            etree.SubElement(ppr, q("a:buChar")).set("char", "•")
        p.append(ppr)
        for i, part in enumerate(text.split("**")):
            if not part:
                continue
            r = etree.SubElement(p, q("a:r"))
            rpr = copy.deepcopy(rpr0)
            bold = True if i % 2 == 1 else o.get("bold")
            fix_rpr(rpr, bold=bold, size=size, color=o.get("color"))
            if rpr.get("spc"):
                rpr.set("spc", str(round(int(rpr.get("spc")) * size / size0)))
            r.append(rpr)
            etree.SubElement(r, q("a:t")).text = part


def size_of(shape):
    r = shape._element.find(".//" + q("a:rPr"))
    return int(r.get("sz", "1800")) / 100


def check(shape, text, size=None, lnf=1.36, bold=False, note=""):
    """Upozori ako tekst ne staje u visinu okvira."""
    size = size or size_of(shape)
    need = n_lines(text, size, shape.width / E - 0.2, bold) * size * lnf / 72
    if need > shape.height / E + 0.05:
        PROBLEMI.append(f"{note or text[:40]!r}: treba {need:.2f} in, ima {shape.height / E:.2f} in")


def set_image_fill(slide, shape, path):
    el = shape._element
    blip = el.find(".//" + q("a:blip"))
    old = blip.get(q("r:embed"))
    _, rid = slide.part.get_or_add_image_part(path)
    blip.set(q("r:embed"), rid)
    for ext in blip.findall(q("a:extLst")):
        blip.remove(ext)
    fr = el.find(".//" + q("a:fillRect"))
    if fr is not None:
        for k in ("l", "t", "r", "b"):
            fr.set(k, "0")
    xml = etree.tostring(slide._element).decode()
    if old and old != rid and ('"%s"' % old) not in xml:
        slide.part.drop_rel(old)


def drop_picture(slide, pic):
    rid = pic._element.find(".//" + q("a:blip")).get(q("r:embed"))
    remove(pic)
    if ('"%s"' % rid) not in etree.tostring(slide._element).decode():
        slide.part.drop_rel(rid)


def clone(slide, shape):
    el = copy.deepcopy(shape._element)
    slide.shapes._spTree.append(el)
    return next(s for s in slide.shapes if s._element is el)


def renumber(slide):
    for i, c in enumerate(slide._element.iter(q("p:cNvPr")), start=2):
        c.set("id", str(i))


def header(slide):
    for s in all_shapes(slide):
        if s.has_text_frame:
            t = s.text_frame.text.strip()
            if t.startswith("БАПУСС"):
                fill(s, ["BAPUSS · Menadžment kvaliteta"])
            elif t.startswith("Београд"):
                fill(s, ["Beograd, decembar 2026."])


def body_lines(text, size, w, lnf=1.36):
    return n_lines(text, size, w) * size * lnf / 72


prs = Presentation(SRC)
S = list(prs.slides)
NOTES = {}
for s in S:
    header(s)

# ===== 1. Naslovni slajd =====
s = S[0]
big = fit("ANALIZA I UNAPREĐENJE", 13.6, 92)
fill(by_text(s, "АНАЛИЗА"), [("ANALIZA I UNAPREĐENJE", {"size": big}), ("KVALITETA USLUGE", {"size": big})])
fill(by_text(s, "ДОСТАВЕ"), [("DOSTAVE HRANE", {"size": big})])
fill(by_text(s, "СЕМИНАРСКИ"), [("MINI PROJEKAT IZ PREDMETA MENADŽMENT KVALITETA", {"size": 24, "bold": True, "color": "636161"})])
fill(by_text(s, "Пример"), [("Primer kompanije Wolt", {"size": fit("Primer kompanije Wolt", 5.8, 40, bold=False)})])
fill(by_text(s, "Кандидат"), ["Kandidat:"])
fill(by_text(s, "Ментор"), ["Mentor:"])
fill(by_text(s, "Вељко"), [("Veljko Pavlović", {"size": 22}), ("br. indeksa 1B1/0057/25", {"size": 22})])
fill(by_text(s, "Проф."), [("Prof. dr Zorana Antić", {"size": 22})])
NOTES[0] = ("Tema mog mini projekta je analiza i unapređenje kvaliteta usluge dostave hrane na primeru kompanije Wolt. "
            "Rad sam uradio po obrascu mini projekta iz udžbenika, u četiri faze, a kvalitet sam proverio sopstvenom porudžbinom.")

# ===== 2. Uvod =====
s = S[1]
fill(by_text(s, "УВОД"), ["UVOD"])
p1 = ("Predmet mini projekta je kvalitet usluge dostave hrane preko aplikacije Wolt, koju koristim dva do tri puta mesečno. "
      "Cilj je da uporedim ono što sam očekivao sa onim što sam dobio i da predložim kako da se usluga unapredi.")
p2 = ("Uslugu sam proverio sopstvenom porudžbinom u subotu, 19. decembra 2026. Tokom porudžbine beležio sam vreme, stanje hrane "
      "i komunikaciju sa restoranom, dostavljačem i podrškom. Podatke o Woltu uzeo sam iz uslova korišćenja i zakona.")
t1, t2 = by_text(s, "Предмет"), by_text(s, "Мини")
fill(t1, [p1]); fill(t2, [p2])
h1 = body_lines(p1, 18, 10.76)
geom(t1, y=4.15, h=h1)
geom(t2, y=4.15 + h1 + 0.16, h=body_lines(p2, 18, 10.88))
if 4.15 + h1 + 0.16 + body_lines(p2, 18, 10.88) > 7.1:
    PROBLEMI.append("Uvod: tekst prelazi okvir")
fill(by_text(s, "Услови"), ["Uslovi korišćenja", "Wolt"])
fill(by_text(s, "Закон"), ["Zakon o zaštiti", "potrošača"])
fill(by_text(s, "Оцене"), ["Moja porudžbina", "19.12.2026."])
set_image_fill(s, by_name(s, "Freeform 25"), f"{ASSETS}/LuShoppingBag.png")
NOTES[1] = ("Predmet mini projekta je kvalitet usluge dostave hrane preko aplikacije Wolt, koju koristim dva do tri puta mesečno. "
            "Uslugu sam proverio sopstvenom porudžbinom u subotu, 19. decembra, i tokom porudžbine beležio vreme, stanje hrane i komunikaciju. "
            "Podatke o tome šta Wolt obećava uzeo sam iz njegovih uslova korišćenja i iz Zakona o zaštiti potrošača.")

# ===== 3. Faza 1 =====
s = S[2]
fill(by_text(s, "ФАЗА 1"), [("FAZA 1", {"size": 96}), ("Istraživanje za računarom", {"size": 36, "lnf": 1.25}),
                            ("pre odluke o korišćenju usluge", {"size": 26, "bold": False, "lnf": 1.3})])
boxes = [("1а)", "Корисник", "1a) Potrebe i zahtevi",
          "Topao i bezbedan obrok bez mlečnih sastojaka. Zahtevi: dostava do 60 min, tačna porudžbina, "
          "ispoštovana napomena i poziv dostavljača. Očekujem 30–45 min."),
         ("1б)", "Оцене", "1b) Informacije",
          "Uporedio sam Glovo, Mr. D i Wolt; restoran koji sam hteo bio je samo na Woltu. Procena 35–45 min je samo procena. "
          "Dostava 170 din, Wolt+ 399 din mesečno."),
         ("1в)", "Податке", "1v) Posebna potreba",
          "Netolerancija na laktozu. Uz jela nema oznaka alergena; podatke daje restoran na zahtev. "
          "Mogu samo da ostavim napomenu, bez potvrde da je primljena.")]
for tstart, xstart, title, text in boxes:
    tt, tx = by_text(s, tstart), by_text(s, xstart)
    fill(tt, [(title, {"size": fit(title, 4.9, 32)})])
    fill(tx, [text]); check(tx, text, note=title)
NOTES[2] = ("U prvoj fazi utvrdio sam šta mi je potrebno pre porudžbine. Potreban mi je topao i bezbedan obrok, a zbog netolerancije na laktozu "
            "jelo ne sme da ima mlečne sastojke. Uporedio sam Glovo, Mr. D i Wolt i izabrao Wolt, jer je restoran koji sam hteo bio samo tamo. "
            "Prema uslovima korišćenja vreme dostave je samo procena, a podatke o alergenima restoran daje na zahtev, pa sam mogao samo da ostavim napomenu.")

# ===== 4. Faza 2: moja porudžbina (2a) =====
s = S[3]
fill(by_text(s, "ФАЗА 2"), ["FAZA 2"])
sub = by_text(s, "Истраживање")
fill(sub, [("Istraživanje na terenu: moja porudžbina (2a)", {"size": 24, "bold": True}),
           ("Subota, 19. decembar 2026, u 19.32: pileći burger, veliki pomfrit i sok iz restorana udaljenog 3 km, "
            "ukupno 1.510 din, plaćeno karticom.", {"size": 18, "before": 6, "bold": False})])
stats = [("4,7", "App Store", "15.044", "49 min", "Vreme dostave", "prva procena bila je 40 min"),
         ("4,3", "Google Play", "511.355", "5 od 6", "Ispunjenih zahteva", "nedostajao je sok od 220 din"),
         ("1,2", "Trustpilot", "8.409", "12 min", "Rešena reklamacija", "povraćaj samo kao Wolt kredit")]
for on, ol, od, n, l, d in stats:
    num, lab, desc = by_text(s, on), by_text(s, ol), by_text(s, od)
    fill(num, [n]); fill(lab, [l]); fill(desc, [d])
    lx = num.left / E + width_in(n, size_of(num), True) + 0.3
    geom(lab, x=lx, w=8.3 - lx)
    if width_in(l, size_of(lab), True) > 8.3 - lx - 0.1:
        PROBLEMI.append(f"oznaka {l!r} ne staje")
drop_picture(s, by_name(s, "Picture 24"))
s.shapes.add_picture(f"{ASSETS}/tok_porudzbine.png", Inches(8.57), Inches(6.05), Inches(10.0), Inches(3.9))
NOTES[3] = ("Porudžbinu sam napravio u subotu, 19. decembra, u 19.32: pileći burger, veliki pomfrit i sok, ukupno 1.510 dinara sa dostavom. "
            "Aplikacija je prvo prikazala dostavu oko 20.12, u 19.58 procenu je pomerila na 20.20 bez objašnjenja, a porudžbina je stigla u 20.21, posle 49 minuta. "
            "Od šest mojih zahteva ispunjeno je pet: sok je nedostajao. Reklamaciju sam prijavio u 20.26, a 220 dinara vraćeno mi je kao Wolt kredit u 20.38.")

# ===== 5. Faza 2: tačnost informacija (2b, 2v) =====
s = S[4]
fill(by_text(s, "ФАЗА 2"), [("FAZA 2", {"size": 96}), ("Tačnost informacija", {"size": 36, "lnf": 1.25}),
                            ("o usluzi i mojoj posebnoj potrebi (2b, 2v)", {"size": 24, "bold": False, "lnf": 1.3})])
cards = [("2б) Време", "Услови јасно", "2b) Vreme dostave",
          "Prikazano je 20.12, a stiglo u 20.21. Procena je pomerena na 20.20 bez objašnjenja, a druga procena bila je tačna."),
         ("2б) Цена", "Тачност", "2b) Cena i Wolt+",
          "Cene i dostava od 170 din bili su tačni. Uz Wolt+ bih uštedeo 170 din; isplati mi se od 3. porudžbine mesečno."),
         ("2в) Wolt", "Корисник наводи", "2v) Napomena",
          "Burger je stigao bez sira i sosa, kako sam tražio, ali mi to niko nije potvrdio pre isporuke."),
         ("2в) Алергени", "Подаци за јела", "2v) Alergeni",
          "Uz pomfrit je stigao sos koji nisam naručio, bez oznake sastava. Nisam ga jeo, jer nisam znao da li ima mleka.")]
for tstart, xstart, title, text in cards:
    tt, tx = by_text(s, tstart), by_text(s, xstart)
    fill(tt, [(title, {"size": fit(title, 3.95, 26)})])
    fill(tx, [(text, {"size": 18})]); check(tx, text, 18, note=title)
set_image_fill(s, by_name(s, "Freeform 12"), f"{ASSETS}/napomena.png")
fill(by_text(s, "Рецензија"), [("Moja napomena restoranu pri naručivanju", {"size": 15, "color": "636161"})])
NOTES[4] = ("Proverio sam da li su informacije iz prve faze bile tačne. Cene, naknada za dostavu i uslovi Wolt+ bili su tačni, "
            "a jedina informacija koja se menjala bilo je vreme dostave. Moja napomena je ispoštovana, burger je stigao bez sira i sosa, "
            "ali to sam saznao tek kad sam otvorio kutiju. Uz pomfrit je stigao sos bez oznake sastava, pa ga nisam jeo.")

# ===== 6. Faza 2: karakteristike kvaliteta (2g) =====
s = S[5]
fill(by_text(s, "ФАЗА 2"), [("FAZA 2", {"size": 96}), ("Karakteristike kvaliteta (2g)", {"size": 36, "lnf": 1.25})])
q1 = ("Na osnovu zahteva i očekivanja iz faze 1 izdvojio sam devet karakteristika kvaliteta i za svaku odredio kriterijum, "
      "odnosno šta smatram zadovoljavajućim nivoom.")
q2 = ("Po ovim kriterijumima u fazi 3 ocenjujem svoju porudžbinu: karakteristika je ostvarena, delimično ostvarena ili nije ostvarena.")
a1, a2 = by_text(s, "Карактеристике квалитета процењене"), by_text(s, "Најбоље")
fill(a1, [q1]); fill(a2, [q2])
hq1 = body_lines(q1, 18, 7.55)
geom(a1, y=5.9, h=hq1)
geom(a2, y=5.9 + hq1 + 0.25, h=body_lines(q2, 18, 7.55))
# redovi desno: grupa, naziv, ocena, opis, linija (raspoređeni po visini)
right = [sh for sh in s.shapes if sh.left / E > 11 and sh.top / E > 1.5]
rows = {}
for sh in right:
    key = min((1.65, 3.38, 5.11, 6.84, 8.57), key=lambda y0: abs(sh.top / E - y0 - 0.3))
    rows.setdefault(key, []).append(sh)
proto = None
for key in sorted(rows):
    parts = rows[key]
    grp = next(p for p in parts if p.shape_type == 6)
    texts = sorted([p for p in parts if p.has_text_frame and p.shape_type != 6], key=lambda p: (round(p.top / E, 1), p.left))
    for p in parts:
        if p.shape_type == 1:   # linija
            remove(p)
    name_tb = next(p for p in texts if p.left / E < 12.5 and p.top / E - key < 0.5)
    val_tb = next(p for p in texts if p.left / E > 15)
    desc_tb = next(p for p in texts if p.top / E - key > 0.5)
    remove(val_tb)
    rows[key] = [grp, name_tb, desc_tb]
    proto = rows[key]
sets = [rows[k] for k in sorted(rows)]
for _ in range(4):
    sets.append([clone(s, p) for p in proto])
krit = [("1. Brzina dostave", "u okviru procene, a najkasnije za 60 minuta"),
        ("2. Potpunost porudžbine", "stižu svi naručeni artikli"),
        ("3. Poštovanje posebnih zahteva", "napomena ispunjena i potvrđena"),
        ("4. Temperatura i stanje hrane", "topla hrana, zatvoreno pakovanje"),
        ("5. Tačnost informacija", "tačne cene, objašnjena promena procene"),
        ("6. Praćenje porudžbine", "status i dostavljač vidljivi do kraja"),
        ("7. Plaćanje", "bar dva načina, naplaćen tačan iznos"),
        ("8. Dostavljač", "poziv, ljubaznost, predaja na vratima"),
        ("9. Rešavanje reklamacije", "odgovor do 15 minuta, rešenje istog dana")]
Y0, STEP, BH = 1.5, 0.965, 0.85
for i, ((grp, nm, ds), (n, d)) in enumerate(zip(sets, krit)):
    y = Y0 + i * STEP
    geom(grp, y=y, h=BH)
    fill(nm, [(n, {"size": 19})]); geom(nm, x=11.85, y=y + 0.07, w=6.75, h=0.38)
    fill(ds, [(d, {"size": 15})]); geom(ds, x=11.86, y=y + 0.45, w=6.75, h=0.34)
    if width_in(d, 15) > 6.5 or width_in(n, 19, True) > 6.5:
        PROBLEMI.append(f"2g red {n!r} predugačak")
NOTES[5] = ("Na osnovu zahteva i očekivanja iz prve faze izdvojio sam devet karakteristika kvaliteta i za svaku odredio kriterijum. "
            "Na primer, brzina dostave je zadovoljavajuća ako porudžbina stigne u okviru procene, a najkasnije za 60 minuta, "
            "a reklamacija je dobro rešena ako podrška odgovori za najviše 15 minuta i reši problem istog dana. Po ovim kriterijumima ocenjujem porudžbinu u trećoj fazi.")

# ===== 7. Faza 3: analiza (3a, 3b) =====
s = S[6]
fill(by_text(s, "ФАЗА 3"), ["FAZA 3"])
fill(by_text(s, "Анализа"), [("Analiza prikupljenih podataka", {"size": 24, "bold": True}),
                             ("Poređenje faze 1 i faze 2 (3a) i ostvarenost karakteristika kvaliteta (3b)", {"size": 18, "before": 6, "bold": False})])
a3 = ("**3a)** Informacije koje Wolt objavljuje bile su tačne. Odstupanja su nastala u delu usluge koji obavlja restoran "
      "i u obaveštavanju: vreme, potpunost, temperatura i potvrda napomene.")
b3 = ("**3b)** Od 9 karakteristika 4 su ostvarene, 4 delimično, a 1 nije. Dobro rade aplikacija, plaćanje, dostavljač i podrška, "
      "a slabije ono što zavisi od restorana.")
ta, tb = by_text(s, "3а)"), by_text(s, "3б)")
fill(ta, [(a3, {"bold": False, "size": 20})]); fill(tb, [(b3, {"bold": False, "size": 20})])
ha = body_lines(a3, 20, 7.55)
geom(ta, y=6.3, h=ha)
geom(tb, y=6.3 + ha + 0.25, h=body_lines(b3, 20, 7.55))
if 6.3 + ha + 0.25 + body_lines(b3, 20, 7.55) > 10.0:
    PROBLEMI.append("3a/3b tekst prelazi okvir")
old_tbl = next(sh for sh in s.shapes if sh.has_table)
remove(old_tbl)
rows_t = [("Element", "Očekivao sam", "Dobio sam", "Ocena"),
          ("Vreme dostave", "30–45 min", "49 min, bez obaveštenja", "Delimično"),
          ("Potpunost", "Sve naručeno", "Nedostajao sok", "Nije ostvareno"),
          ("Temperatura", "Topla hrana", "Burger topao, pomfrit mlak", "Delimično"),
          ("Napomena", "Ispunjena i potvrđena", "Ispunjena, bez potvrde", "Delimično"),
          ("Podrška", "Odgovor za par minuta", "7 min, povraćaj u kreditu", "Ostvareno")]
gf = s.shapes.add_table(len(rows_t), 4, Inches(10.5), Inches(6.12), Inches(8.15), Inches(3.75))
tbl = gf.table
tblPr = tbl._tbl.find(q("a:tblPr"))
tblPr.set("firstRow", "1"); tblPr.set("bandRow", "0")
sid = tblPr.find(q("a:tableStyleId"))
if sid is None:
    sid = etree.SubElement(tblPr, q("a:tableStyleId"))
sid.text = "{5940675A-B579-460E-94D1-54222C63F5DA}"   # No Style, Table Grid
for i, w in enumerate((1.6, 2.1, 2.45, 2.0)):
    tbl.columns[i].width = Inches(w)
for ri, row in enumerate(rows_t):
    tbl.rows[ri].height = Inches(0.55 if ri == 0 else 0.64)
    for ci, val in enumerate(row):
        cell = tbl.cell(ri, ci)
        cell.margin_left = cell.margin_right = Inches(0.08)
        cell.margin_top = cell.margin_bottom = Inches(0.04)
        cell.vertical_anchor = MSO_ANCHOR.MIDDLE
        tf = cell.text_frame
        tf.text = val
        r = tf.paragraphs[0].runs[0]
        r.font.size = Pt(14)
        r.font.name = FONT
        head = ri == 0
        r.font.bold = head or ci == 0 or ci == 3
        r.font.color.rgb = RGBColor.from_string("FFFFFF" if head else "222223")
        r._r.get_or_add_rPr().set("lang", LANG)
        if head:
            cell.fill.solid(); cell.fill.fore_color.rgb = RGBColor.from_string("403D39")
        if n_lines(val, 14, [1.6, 2.1, 2.45, 2.0][ci] - 0.16, head or ci in (0, 3)) > 2:
            PROBLEMI.append(f"ćelija {val!r} ima više od 2 reda")
NOTES[6] = ("Kada uporedim prvu i drugu fazu, informacije koje Wolt objavljuje bile su tačne: cene, naknada, načini plaćanja i uslovi Wolt+. "
            "Odstupanja su nastala u delu usluge koji obavlja restoran i u obaveštavanju: porudžbina je kasnila bez objašnjenja, nedostajao je sok, "
            "pomfrit je bio mlak, a napomena je ispunjena bez potvrde. Od devet karakteristika četiri su ostvarene, četiri delimično, a jedna nije.")

# ===== 8. Faza 3: usaglašenost i reklamacija (3v) =====
s = S[7]
fill(by_text(s, "ФАЗА 3"), [("FAZA 3", {"size": 96}), ("Usaglašenost i reakcija", {"size": 32, "lnf": 1.25}),
                            ("na reklamaciju (3v)", {"size": 32, "lnf": 1.25})])
stat = [("8 и 15", "Рокови", "Član 101 Zakona",
         "Usluga mora biti saobrazna ugovoru. Sok koji sam platio nije stigao, pa usluga nije bila usaglašena sa zahtevima."),
        ("99%", "Негативних", "7 i 12 minuta",
         "Operater se javio za 7 minuta, a povraćaj je stigao za 12. Rok iz uslova korišćenja je 8 dana."),
        ("Члан 100", "При кашњењу", "220 din u kreditu",
         "Novac je automatski vraćen kao Wolt kredit, bez pitanja da li želim povraćaj na bankovni račun.")]
for ts, xs, title, text in stat:
    tt, tx = by_text(s, ts), by_text(s, xs)
    fill(tt, [title]); geom(tt, w=6.6)
    if width_in(title, size_of(tt), True) > 6.5:
        PROBLEMI.append(f"naslov {title!r} ne staje")
    fill(tx, [text]); check(tx, text, note=title)
set_image_fill(s, by_name(s, "Freeform 15"), f"{ASSETS}/reklamacija.png")
fill(by_text(s, "Рецензија"), [("Tok moje reklamacije u četu aplikacije, 19.12.2026.", {"size": 15, "color": "636161"})])
NOTES[7] = ("Usluga nije bila u potpunosti usaglašena sa zahtevima, jer sok koji sam platio nije stigao, a prema Zakonu o zaštiti potrošača usluga mora biti saobrazna ugovoru. "
            "Reklamaciju sam prijavio u četu: operater se javio za sedam minuta, a povraćaj je stigao za dvanaest, mnogo pre roka od osam dana. "
            "Međutim, 220 dinara vraćeno mi je automatski kao Wolt kredit, bez pitanja da li želim povraćaj na račun, i niko mi nije objasnio zašto je sok izostao.")

# ===== 9. Faza 4: predlog za unapređenje =====
s = S[8]
fill(by_text(s, "ФАЗА 4"), [("FAZA 4", {"size": 96}), ("Predlog za unapređenje", {"size": 36, "lnf": 1.25})])
pic = next(sh for sh in s.shapes if sh.shape_type == 13)
x, y, w, h = pic.left, pic.top, pic.width, pic.height
drop_picture(s, pic)
s.shapes.add_picture(f"{ASSETS}/pdca.png", x, y, w, h)
cap = "Uvođenje mera po krugu stalnog poboljšavanja (PDCA)"
fill(by_text(s, "Ишикава"), [(cap, {"size": fit(cap, 6.9, 20)})])
mere = ["Kontrolna lista pri pakovanju i preuzimanju",
        "Restoran potvrđuje napomenu ili nudi izmenu",
        "Obavezne oznake alergena, filter „bez laktoze“",
        "Vreme kao raspon i obaveštenje o kašnjenju",
        "Kutije sa otvorima za prženu hranu, termo-torbe",
        "Korisnik bira povraćaj: na račun ili u kreditu"]
mtb = by_text(s, "Корективне")
merenje = "Merenje: porudžbine na vreme, nepotpune porudžbine i vreme rešavanja reklamacija, uz kratku anketu posle porudžbine"
fill(mtb, [("Predlozi za probleme iz moje porudžbine:", {"size": 20, "bold": True})] +
     [(m, {"size": 20, "bullet": True, "before": 5, "bold": False}) for m in mere] +
     [(merenje, {"size": 18, "bold": True, "before": 10})])
need = (1 + sum(n_lines(m, 20, 8.4 - 0.35 - 0.2) for m in mere)) * 20 * 1.36 / 72 + 6 * 5 / 72 + 10 / 72 \
    + n_lines(merenje, 18, 8.2, True) * 18 * 1.36 / 72
if 5.45 + need > 10.0:
    PROBLEMI.append(f"Faza 4: tekst {need:.2f} in prelazi okvir")
NOTES[8] = ("Za svaki problem iz porudžbine predložio sam rešenje. Za sok koji je nedostajao predlažem kontrolnu listu pri pakovanju, "
            "za napomenu potvrdu restorana, za alergene obavezne oznake i filter „bez laktoze“, za kašnjenje prikaz vremena kao raspona i obaveštenje, "
            "za mlak pomfrit bolje pakovanje, a za povraćaj da korisnik sam bira između računa i kredita. "
            "Mere bi se uvodile po krugu stalnog poboljšavanja: planiranje, proba kod manjeg broja restorana, provera i primena kod svih.")

# ===== 10. Zaključak =====
s = S[9]
fill(by_text(s, "ЗАКЉУЧАК"), ["ZAKLJUČAK"])
concl = [("Јака", "Добро развијена", "Jaka strana",
          "Pregledna aplikacija, tačne informacije, praćenje i plaćanje bez greške; podrška se javila za 7 minuta."),
         ("Слабе", "Поузданост", "Slabe tačke",
          "Nedostajao je sok, pomfrit je bio mlak, porudžbina je kasnila bez objašnjenja, a napomena nije potvrđena."),
         ("Препорука", "Предложене", "Slabost aplikacije",
          "220 din za sok vraćeno je automatski kao Wolt kredit, bez pitanja o povraćaju na bankovni račun.")]
for ts, xs, title, text in concl:
    tt, tx = by_text(s, ts), by_text(s, xs)
    fill(tt, [title]); fill(tx, [text]); check(tx, text, note=title)
fill(by_text(s, "ХВАЛА"), [("HVALA", {"size": 104})])
fill(by_text(s, "НА ПАЖЊИ"), [("NA PAŽNJI", {"size": 104})])
fill(by_text(s, "Кандидат"), ["Kandidat:"]); fill(by_text(s, "Ментор"), ["Mentor:"])
fill(by_text(s, "Вељко"), [("Veljko Pavlović", {"size": 22})]); fill(by_text(s, "Проф."), [("Prof. dr Zorana Antić", {"size": 22})])
NOTES[9] = ("Moja porudžbina pokazala je da Wolt dobro radi deo usluge koji sam kontroliše: aplikacija je pregledna, informacije su tačne, "
            "praćenje i plaćanje rade bez greške, a podrška se brzo javila. Slabosti su u delu koji zavisi od restorana i u obaveštavanju korisnika. "
            "Slabost same aplikacije je to što mi je novac za sok automatski vraćen kao Wolt kredit, bez pitanja da li želim povraćaj na račun, "
            "pa mogu da ga iskoristim samo za novu porudžbinu. Hvala na pažnji.")

# ---------- font, jezik, preostala ćirilica ----------
for sl in S:
    for rpr in list(sl._element.iter(q("a:rPr"))) + list(sl._element.iter(q("a:endParaRPr"))) + list(sl._element.iter(q("a:defRPr"))):
        fix_rpr(rpr)
    renumber(sl)
for i, text in NOTES.items():
    S[i].notes_slide.notes_text_frame.text = text
cyr = []
for i, sl in enumerate(S, 1):
    for sh in all_shapes(sl):
        if sh.has_text_frame and any("\u0400" <= ch <= "\u04FF" for ch in sh.text_frame.text):
            cyr.append((i, sh.name, sh.text_frame.text[:40]))
prs.core_properties.title = "Analiza i unapređenje kvaliteta usluge dostave hrane – primer kompanije Wolt"
prs.core_properties.author = "Veljko Pavlović"
prs.save(OUT)
print("OK", OUT)
print("ćirilica:", cyr or "nema")
print("problemi:", PROBLEMI or "nema")
