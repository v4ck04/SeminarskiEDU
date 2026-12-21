# Slike za prezentaciju usklađenu sa mini projektom (lično iskustvo, latinica).
# Upotreba: python3 prezentacija_licno_slike.py <izlazni_dir>
# Pravi: tok_porudzbine.png, napomena.png, reklamacija.png, pdca.png
import sys

import matplotlib
matplotlib.use("Agg")
import matplotlib.pyplot as plt
from matplotlib import font_manager as fm
from matplotlib.patches import FancyArrowPatch, FancyBboxPatch
from PIL import Image, ImageDraw, ImageFont

OUT = sys.argv[1]
FD = "/usr/share/fonts/opentype/inter/"
for f in ["Inter-Regular.otf", "Inter-Bold.otf", "Inter-SemiBold.otf"]:
    fm.fontManager.addfont(FD + f)
plt.rcParams["font.family"] = "Inter"
DARK, MID, LIGHT, LINE = "#222223", "#636161", "#A9A6A2", "#BDBAB6"

# ---------- 1) Tok porudžbine (10,0 x 3,9 in, providna pozadina) ----------
def m(t):
    h, mm = t.split(".")
    return int(h) * 60 + int(mm)

fig, ax = plt.subplots(figsize=(10.0, 3.9), dpi=200)
fig.patch.set_alpha(0)
ax.set_facecolor("none")
ax.set_xlim(m("19.27"), m("20.43"))
ax.set_ylim(-1.75, 1.75)
ax.axis("off")
ax.plot([m("19.30"), m("20.40")], [0, 0], color=LINE, lw=3, zorder=1, solid_capstyle="round")
# prva procena (20.12) isprekidano
x12 = m("20.12")
ax.plot([x12, x12], [-1.28, 0.55], color=MID, lw=1.6, ls=(0, (3, 2)), zorder=1)
ax.text(x12, -1.36, "prva procena 20.12", ha="center", va="top", fontsize=12, color=MID)
# događaji: (vreme, tekst, gore/dole, problem, poravnanje)
ev = [("19.32", "Poslao sam\nporudžbinu", 1, False, "left"),
      ("19.34", "Restoran\nprihvatio", -1, False, "left"),
      ("19.58", "Procena pomerena\nna 20.20, bez razloga", 1, True, "center"),
      ("20.04", "Dostavljač\npreuzeo", -1, False, "center"),
      ("20.21", "Na vratima,\nposle 49 min", 1, False, "center"),
      ("20.26", "Prijavio sam\nda nema soka", -1, True, "center"),
      ("20.38", "220 din\nkao Wolt kredit", 1, True, "right")]
for t, txt, side, prob, ha in ev:
    x = m(t)
    ax.scatter([x], [0], s=150 if prob else 95, color=DARK if prob else MID, zorder=3,
               edgecolors="white", linewidths=1.5)
    ax.plot([x, x], [0, 0.32 * side], color=DARK if prob else MID, lw=1.2, zorder=2)
    y = 0.42 * side
    xa = x - 0.8 if ha == "left" else (x + 0.8 if ha == "right" else x)
    va = "bottom" if side > 0 else "top"
    if side > 0:
        ax.text(xa, y + 0.55, t, ha=ha, va="bottom", fontsize=17, fontweight="bold", color=DARK)
        ax.text(xa, y, txt, ha=ha, va="bottom", fontsize=13, color=DARK if prob else MID, linespacing=1.15)
    else:
        ax.text(xa, y, t, ha=ha, va="top", fontsize=17, fontweight="bold", color=DARK)
        ax.text(xa, y - 0.33, txt, ha=ha, va="top", fontsize=13, color=DARK if prob else MID, linespacing=1.15)
fig.text(0.01, 0.975, "Tok moje porudžbine, subota 19.12.2026.", fontsize=18, fontweight="bold", color=DARK, va="top")
fig.text(0.01, 0.015, "Izvor: moji snimci ekrana iz aplikacije Wolt. Tamne tačke su problemi.", fontsize=11, color=MID, va="bottom")
fig.subplots_adjust(left=0.01, right=0.99, top=0.86, bottom=0.08)
fig.savefig(f"{OUT}/tok_porudzbine.png", transparent=True)
plt.close(fig)

# ---------- 2) i 3) Tamne kartice (kao snimci ekrana iz aplikacije) ----------
BG, WHITE, GRAY = (28, 28, 29), (255, 255, 255), (152, 152, 157)
F = lambda w, s: ImageFont.truetype(FD + ("Inter-Bold.otf" if w else "Inter-Regular.otf"), s)

def wrap(draw, text, font, width):
    lines, cur = [], ""
    for w in text.split():
        t = (cur + " " + w).strip()
        if draw.textlength(t, font=font) <= width:
            cur = t
        else:
            lines.append(cur); cur = w
    lines.append(cur)
    return lines

def card(ratio, name, title, sub, body, rows=None, last=None):
    W = 1636; H = round(W / ratio)
    im = Image.new("RGB", (W, H), BG); d = ImageDraw.Draw(im)
    x = 150
    ops = [(F(1, 62), title, WHITE, 0, 100), (F(0, 40), sub, GRAY, 0, 95)]
    for ln in (wrap(d, body, F(0, 54), W - 2 * x) if body else []):
        ops.append((F(0, 54), ln, (205, 205, 210), 0, 72))
    for t, txt in rows or []:
        ops.append((F(1, 50), t, WHITE, 0, 0)); ops.append((F(0, 50), txt, (205, 205, 210), 190, 78))
    if last:
        ops.append((None, None, None, 0, 18))
        for ln in wrap(d, last, F(1, 46), W - 2 * x):
            ops.append((F(1, 46), ln, WHITE, 0, 62))
    total = sum(o[4] for o in ops) - 20
    y = (H - total) // 2
    for font, text, col, dx, step in ops:
        if text:
            d.text((x + dx, y), text, font=font, fill=col)
        y += step
    im = im.resize((W * 2, H * 2), Image.LANCZOS)
    im.save(f"{OUT}/{name}.png")
    print(name, im.size, "kraj teksta", y, "od", H)

card(1.9408, "napomena", "Moja napomena restoranu", "Pileći burger · subota, 19.12.2026, 19.32",
     "„Bez sira i bez sosa, imam netoleranciju na laktozu. Hvala!“",
     last="Stiglo je bez sira i sosa, ali bez ikakve potvrde unapred.")
card(1.9138, "reklamacija", "Moja reklamacija u četu", "Nedostajao je sok od 220 dinara", None,
     rows=[("20.26", "Prijavio sam da nedostaje sok"), ("20.33", "Javio se operater i izvinio se"),
           ("20.38", "220 din vraćeno kao Wolt kredit")],
     last="Niko me nije pitao za povraćaj na račun.")

# ---------- 4) PDCA krug (1360 x 720, pozadina F5F5F5) ----------
fig = plt.figure(figsize=(6.8, 3.6), dpi=200)
fig.patch.set_facecolor("#F5F5F5")
ax = fig.add_axes([0, 0, 1, 1]); ax.set_xlim(0, 6.8); ax.set_ylim(0, 3.6); ax.axis("off")
boxes = [(0.35, 2.05, "1. Planiraj", "izabrati meru i\nšta će se meriti", DARK, "white"),
         (3.75, 2.05, "2. Uradi", "probati meru kod\nmanjeg broja restorana", "#403D39", "white"),
         (3.75, 0.2, "3. Proveri", "uporediti porudžbine\npre i posle mere", "#E6E4E1", DARK),
         (0.35, 0.2, "4. Deluj", "primeniti kod svih\npartnera ili popraviti", "#E6E4E1", DARK)]
BW, BH = 2.7, 1.35
for x, y, t, s, fc, tc in boxes:
    ax.add_patch(FancyBboxPatch((x, y), BW, BH, boxstyle="round,pad=0,rounding_size=0.12", fc=fc, ec=DARK, lw=1.2))
    ax.text(x + 0.2, y + BH - 0.22, t, ha="left", va="top", fontsize=17, fontweight="bold", color=tc)
    ax.text(x + 0.2, y + BH - 0.62, s, ha="left", va="top", fontsize=13, color=tc, linespacing=1.2)
arr = dict(arrowstyle="-|>", mutation_scale=16, lw=1.8, color=MID)
TOP, BOT = 2.05, 0.2
ax.add_patch(FancyArrowPatch((0.35 + BW + 0.05, TOP + BH / 2), (3.75 - 0.05, TOP + BH / 2), **arr))
ax.add_patch(FancyArrowPatch((3.75 + BW / 2, TOP - 0.05), (3.75 + BW / 2, BOT + BH + 0.05), **arr))
ax.add_patch(FancyArrowPatch((3.75 - 0.05, BOT + BH / 2), (0.35 + BW + 0.05, BOT + BH / 2), **arr))
ax.add_patch(FancyArrowPatch((0.35 + BW / 2, BOT + BH + 0.05), (0.35 + BW / 2, TOP - 0.05), **arr))
fig.savefig(f"{OUT}/pdca.png", facecolor="#F5F5F5")
plt.close(fig)
print("ok")
