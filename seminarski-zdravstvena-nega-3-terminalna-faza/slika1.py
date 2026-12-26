# Slika 1: bolesti kod odraslih kojima je potrebna palijativna nega (WHO, 2020)
import matplotlib
matplotlib.use("Agg")
import matplotlib.pyplot as plt
plt.rcParams.update({"font.family": "Liberation Serif", "font.size": 12})
k = ["Кардиоваскуларне болести", "Рак", "Хроничне респираторне болести", "Сида", "Дијабетес"]
v = [38.5, 34.0, 10.3, 5.7, 4.6]
fig, ax = plt.subplots(figsize=(6.6, 3.4), dpi=200)
ax.barh(k, v, color="#2f5f8f", height=0.55)
for i, x in enumerate(v):
    ax.text(x + 0.6, i, f"{x:.1f}%".replace(".", ","), va="center")
ax.invert_yaxis(); ax.set_xlim(0, 45); ax.set_xlabel("Удео одраслих којима је потребна палијативна нега (%)")
ax.spines[["top", "right"]].set_visible(False)
ax.xaxis.grid(True, color="#e0e0e0", linewidth=0.8); ax.set_axisbelow(True)
fig.tight_layout(); fig.savefig("slika1.png")
