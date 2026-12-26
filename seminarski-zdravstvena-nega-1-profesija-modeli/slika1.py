# Slika 1: procenjeni nedostatak medicinskih sestara u svetu (WHO, 2025)
import matplotlib
matplotlib.use("Agg")
import matplotlib.pyplot as plt
plt.rcParams.update({"font.family": "Liberation Serif", "font.size": 12})
g = ["2020.", "2023.", "2030.\n(пројекција)"]
v = [6.2, 5.8, 4.1]
fig, ax = plt.subplots(figsize=(6.2, 3.2), dpi=200)
b = ax.bar(g, v, color=["#2f5f8f", "#2f5f8f", "#a9bfd6"], width=0.5)
for r, x in zip(b, v):
    ax.text(r.get_x() + r.get_width() / 2, x + 0.12, f"{x:.1f}".replace(".", ","), ha="center", va="bottom")
ax.set_ylabel("Милиона сестара")
ax.set_ylim(0, 7.2)
ax.spines[["top", "right"]].set_visible(False)
ax.yaxis.grid(True, color="#e0e0e0", linewidth=0.8); ax.set_axisbelow(True)
fig.tight_layout(); fig.savefig("slika1.png")
