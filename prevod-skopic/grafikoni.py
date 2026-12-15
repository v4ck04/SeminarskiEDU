#!/usr/bin/env python3
"""Ponovo crta grafikone iz ankete (slike 4.1–4.11) sa srpskim oznakama.
Brojevi su preuzeti tačno sa originalnih grafikona u radu M. Škopić (2026)."""
import os, sys
import matplotlib
matplotlib.use('Agg')
import matplotlib.pyplot as plt
from matplotlib.ticker import PercentFormatter

OUT = sys.argv[1] if len(sys.argv) > 1 else 'slike'
os.makedirs(OUT, exist_ok=True)
plt.rcParams.update({'font.family': 'DejaVu Sans', 'font.size': 11})
BLUE = '#5B9BD5'
STACK = ['#4F81BD', '#C0504D', '#9BBB59', '#8064A2', '#4BACC6']
LIK = ['Uopšte se ne slažem', 'Ne slažem se', 'Nemam mišljenje', 'Slažem se', 'Potpuno se slažem']

def fmt(v, dec=0):
    s = f'{v:.{dec}f}'.replace('.', ',')
    return s + '%'

def bars(name, cats, vals, ylabel, ymax, step):
    fig, ax = plt.subplots(figsize=(7.5, 4.2), dpi=200)
    b = ax.bar(cats, vals, color=BLUE, width=0.45)
    for r, v in zip(b, vals):
        ax.text(r.get_x() + r.get_width() / 2, v + ymax * 0.015, fmt(v), ha='center', va='bottom', fontsize=10, color='#404040')
    ax.set_ylim(0, ymax); ax.set_yticks(range(0, ymax + 1, step))
    ax.yaxis.set_major_formatter(PercentFormatter(decimals=0))
    ax.set_ylabel(ylabel, color='#404040')
    ax.grid(axis='y', color='#D9D9D9'); ax.set_axisbelow(True)
    for s in ['top', 'right', 'left']: ax.spines[s].set_visible(False)
    ax.spines['bottom'].set_color('#BFBFBF')
    ax.tick_params(colors='#404040', length=0)
    fig.tight_layout(); fig.savefig(f'{OUT}/{name}.png'); plt.close(fig)

def stacked(name, rows):
    """rows: lista (oznaka, [5 vrednosti]) odozgo nadole."""
    fig, ax = plt.subplots(figsize=(9, 0.9 * len(rows) + 1.6), dpi=200)
    labels = [r[0] for r in rows][::-1]
    data = [r[1] for r in rows][::-1]
    for i, vals in enumerate(data):
        left = 0
        k = 100 / sum(vals)  # kao Excel „100 % naslagani“ grafikon
        for j, v0 in enumerate(vals):
            v = v0 * k
            ax.barh(i, v, left=left, color=STACK[j], height=0.32, label=LIK[j] if i == 0 else None)
            if v >= 5:
                ax.text(left + v / 2, i, fmt(v0, 1), ha='center', va='center', fontsize=9, color='#262626')
            else:
                ax.text(left + v / 2, i + 0.3 + 0.13 * (j % 2), fmt(v0, 1), ha='center', va='bottom', fontsize=8.5, color='#404040')
            left += v
    ax.set_yticks(range(len(labels))); ax.set_yticklabels(labels)
    ax.set_xlim(0, 100); ax.xaxis.set_major_formatter(PercentFormatter(decimals=0))
    ax.set_xticks(range(0, 101, 20))
    ax.grid(axis='x', color='#D9D9D9'); ax.set_axisbelow(True)
    for s in ['top', 'right', 'left', 'bottom']: ax.spines[s].set_visible(False)
    ax.tick_params(colors='#404040', length=0)
    ax.legend(loc='upper center', bbox_to_anchor=(0.42, -0.14), ncol=5, frameon=False, fontsize=8.5, handlelength=0.8, columnspacing=1.0)
    ax.set_ylim(-0.6, len(labels) - 0.1)
    fig.tight_layout(); fig.savefig(f'{OUT}/{name}.png'); plt.close(fig)

bars('slika_4_1', ['Proizvodnja', 'Trgovina', 'Logistika i\ndistribucija', 'Drugo'], [25, 19, 49, 6], 'Procenat ispitanika', 60, 10)
bars('slika_4_2', ['Manje od 1 godine', '1–3 godine', '4–6 godina', 'Više od 6 godina'], [8, 27, 18, 48], 'Procenat ispitanika', 60, 10)
bars('slika_4_3', ['Skladišni radnik', 'Upravnik skladišta', 'Logistički menadžer', 'IT podrška'], [9, 20, 35, 11], 'Procenat ispitanika', 40, 5)
bars('slika_4_4', ['Da', 'Delimično', 'Ne'], [66, 24, 10], 'Procenat ispitanika', 70, 10)
stacked('slika_4_5', [
    ('Veća produktivnost zaposlenih', [1.4, 4.1, 13.5, 41.9, 39.2]),
    ('Kraće vreme prijema i otpreme', [1.4, 5.4, 13.5, 36.5, 43.2]),
    ('Bolja organizacija prostora', [4.1, 4.1, 10.8, 35.1, 45.9]),
    ('Brža obrada robe', [4.1, 9.6, 8.2, 39.7, 38.4])])

# slika 4.6: grupisani stubovi
fig, ax = plt.subplots(figsize=(7.5, 4.2), dpi=200)
import numpy as np
x = np.arange(3); w = 0.28
bk = [69.4, 12.5, 18.1]; rf = [29.2, 20.8, 50.0]
b1 = ax.bar(x - w / 2 - 0.02, bk, w, color='#4F81BD', label='Bar kod')
b2 = ax.bar(x + w / 2 + 0.02, rf, w, color='#C0504D', label='RFID')
for bs, vs, bold in ((b1, bk, True), (b2, rf, False)):
    for r, v in zip(bs, vs):
        ax.text(r.get_x() + r.get_width() / 2, v + 1.2, fmt(v, 1), ha='center', va='bottom', fontsize=10, color='#404040', fontweight='bold' if bold else 'normal')
ax.set_xticks(x); ax.set_xticklabels(['Da', 'Delimično', 'Ne'])
ax.set_ylim(0, 80); ax.set_yticks(range(0, 81, 10))
ax.yaxis.set_major_formatter(PercentFormatter(decimals=1))
ax.yaxis.set_major_formatter(matplotlib.ticker.FuncFormatter(lambda v, p: f'{v:.1f}'.replace('.', ',') + '%'))
ax.grid(axis='y', color='#D9D9D9'); ax.set_axisbelow(True)
for s in ['top', 'right', 'left']: ax.spines[s].set_visible(False)
ax.spines['bottom'].set_color('#BFBFBF'); ax.tick_params(colors='#404040', length=0)
ax.legend(loc='upper center', bbox_to_anchor=(0.5, -0.1), ncol=2, frameon=False)
fig.tight_layout(); fig.savefig(f'{OUT}/slika_4_6.png'); plt.close(fig)

stacked('slika_4_7', [
    ('Tačniji i dostupniji\npodaci o zalihama', [1.4, 2.8, 12.5, 44.4, 38.9]),
    ('Manje grešaka u skladišnim procesima', [0.0, 6.9, 9.7, 54.2, 29.2]),
    ('Tačnije praćenje robe', [5.6, 6.9, 12.5, 41.7, 33.3])])
bars('slika_4_8', ['Da', 'Delimično', 'Ne'], [63, 26, 11], 'Stepen integracije', 70, 10)
stacked('slika_4_9', [
    ('Bolje planiranje nabavke,\nprodaje i distribucije', [1.4, 5.6, 13.9, 50.0, 29.2]),
    ('Bolja komunikacija između odeljenja', [2.8, 8.3, 6.9, 51.4, 30.6]),
    ('Brže prosleđivanje informacija', [1.4, 8.3, 11.1, 45.8, 33.3])])
stacked('slika_4_10', [
    ('Praćenje aktivnosti i\nsprečavanje zloupotreba', [2.8, 6.9, 15.3, 43.1, 29.2]),
    ('Veća bezbednost podataka', [1.4, 8.3, 16.7, 36.1, 37.5]),
    ('Bolji nadzor pristupa\npodacima', [2.8, 1.4, 6.9, 45.8, 43.1])])
stacked('slika_4_11', [
    ('Bolji kvalitet usluga za kupce', [1.4, 8.3, 8.3, 52.8, 29.2]),
    ('Ekonomska opravdanost uvođenja', [2.8, 6.9, 18.1, 44.4, 27.8]),
    ('Smanjenje nepotrebnih zaliha', [1.4, 15.3, 19.4, 44.4, 19.4]),
    ('Smanjenje operativnih troškova', [2.8, 9.7, 11.1, 50.0, 26.4])])
print('gotovo')
