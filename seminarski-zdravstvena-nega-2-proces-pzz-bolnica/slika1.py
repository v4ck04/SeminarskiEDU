# Slika 1: sati nege u 24 h po kategoriji (M. E. Varstler, 1972, prema Stojadinov-Ilic, 2015, str. 135)
import matplotlib
matplotlib.use("Agg")
import matplotlib.pyplot as plt
plt.rcParams.update({"font.family": "Liberation Serif", "font.size": 12})
k = ["Самонега", "Минимална нега", "Интермедијална нега", "Модификована интензивна нега", "Интензивна нега"]
r = [(1, 2), (3, 4), (5, 6), (7, 8), (10, 14)]
fig, ax = plt.subplots(figsize=(6.6, 3.4), dpi=200)
for i, (a, b) in enumerate(r):
    ax.barh(i, b - a, left=a, height=0.5, color="#2f5f8f")
    ax.text(b + 0.25, i, f"{a}–{b} h", va="center")
ax.set_yticks(range(5), k); ax.invert_yaxis()
ax.set_xlim(0, 16); ax.set_xticks(range(0, 17, 2)); ax.set_xlabel("Сати неге у току 24 сата")
ax.spines[["top", "right"]].set_visible(False)
ax.xaxis.grid(True, color="#e0e0e0", linewidth=0.8); ax.set_axisbelow(True)
fig.tight_layout(); fig.savefig("slika1.png")
