# Slike 1 i 2: stopa cirkularne upotrebe materijala (Eurostat, skup podataka cei_srm030, ažurirano 30.11.2026).
# Podaci se čitaju iz eurostat_cei_srm030.json (preuzeto sa API-ja Eurostata 09.12.2026).
import json
import matplotlib
matplotlib.use("Agg")
import matplotlib.pyplot as plt

plt.rcParams.update({"font.family": "Liberation Serif", "font.size": 12})
d = json.load(open("eurostat_cei_srm030.json"))
gi = d["dimension"]["geo"]["category"]["index"]
ti = d["dimension"]["time"]["category"]["index"]
nT = len(ti)
val = lambda g, t: d["value"].get(str(gi[g] * nT + ti[t]))
flag = lambda g, t: d.get("status", {}).get(str(gi[g] * nT + ti[t]))
zarez = lambda v: f"{v:.1f}".replace(".", ",")

# Slika 1: EU-27, 2004–2024 (2025. izostavljena jer nosi oznaku Eurostata)
god = [str(y) for y in range(2004, 2025)]
y = [val("EU27_2020", t) for t in god]
assert all(flag("EU27_2020", t) is None for t in god)
fig, ax = plt.subplots(figsize=(6.4, 3.2), dpi=200)
ax.plot([int(g) for g in god], y, color="#2c6e49", linewidth=2.2, marker="o", markersize=3.5)
for g in ("2004", "2014", "2024"):
    ax.annotate(zarez(val("EU27_2020", g)) + "%", (int(g), val("EU27_2020", g)), textcoords="offset points",
                xytext=(0, 8), ha="center", fontsize=10)
ax.set_ylim(0, 15)
ax.set_xticks(range(2004, 2025, 2))
ax.set_ylabel("Стопа циркуларне употребе (%)")
ax.spines[["top", "right"]].set_visible(False)
ax.yaxis.grid(True, color="#e3e3e3", linewidth=0.8); ax.set_axisbelow(True)
fig.tight_layout(); fig.savefig("slika1.png"); plt.close(fig)

# Slika 2: odabrane zemlje, 2024.
zemlje = [("NL", "Холандија"), ("IT", "Италија"), ("FR", "Француска"), ("DE", "Немачка"), ("EU27_2020", "ЕУ-27"),
          ("SI", "Словенија"), ("HR", "Хрватска"), ("BG", "Бугарска"), ("RO", "Румунија")]
for g, _ in zemlje:
    assert flag(g, "2024") is None, g
vr = [val(g, "2024") for g, _ in zemlje]
fig, ax = plt.subplots(figsize=(6.4, 3.3), dpi=200)
boje = ["#9c2f2f" if g == "EU27_2020" else "#2c6e49" for g, _ in zemlje]
b = ax.barh([n for _, n in zemlje][::-1], vr[::-1], color=boje[::-1], height=0.6)
for r, v in zip(b, vr[::-1]):
    ax.text(v + 0.4, r.get_y() + r.get_height() / 2, zarez(v) + "%", va="center", fontsize=10)
ax.set_xlim(0, 34)
ax.set_xlabel("Стопа циркуларне употребе материјала у 2024. (%)")
ax.spines[["top", "right"]].set_visible(False)
fig.tight_layout(); fig.savefig("slika2.png"); plt.close(fig)
print("ok", list(zip(god, y))[-3:], vr)
