# Slika 1: šematski prikaz opšteg adaptacionog sindroma (prema opisu u Selye, 1936).
# Kriva je ilustrativna: prikazuje smer promene otpornosti po fazama, ne izmerene vrednosti.
import matplotlib
matplotlib.use("Agg")
import matplotlib.pyplot as plt
import numpy as np

plt.rcParams.update({"font.family": "Liberation Serif", "font.size": 12})

t = np.linspace(0, 10, 600)
normal = 1.0
# alarmna reakcija: kratak pad, zatim porast; otpor: plato iznad normale; iscrpljenost: pad ispod normale
y = np.piecewise(
    t,
    [t < 1.4, (t >= 1.4) & (t < 3.0), (t >= 3.0) & (t < 6.8), t >= 6.8],
    [
        lambda x: normal - 0.35 * np.sin(np.pi * x / 1.4),
        lambda x: normal + 0.55 * (1 - np.cos(np.pi * (x - 1.4) / 1.6)) / 2,
        lambda x: normal + 0.55,
        lambda x: normal + 0.55 - 1.05 * (1 - np.cos(np.pi * np.minimum((x - 6.8) / 3.2, 1))) / 2,
    ],
)

fig, ax = plt.subplots(figsize=(6.4, 3.4), dpi=200)
ax.plot(t, y, color="#2e4a7a", linewidth=2.4)
ax.axhline(normal, color="#888888", linestyle="--", linewidth=1)
ax.text(4.9, normal - 0.04, "уобичајени ниво отпорности", ha="center", va="top", fontsize=10, color="#555555")
for x in (3.0, 6.8):
    ax.axvline(x, color="#bbbbbb", linewidth=0.8)
ax.text(1.5, 1.82, "Алармна\nреакција", ha="center", va="top", fontsize=11)
ax.text(4.9, 1.82, "Фаза отпора", ha="center", va="top", fontsize=11)
ax.text(8.4, 1.82, "Фаза\nисцрпљености", ha="center", va="top", fontsize=11)
ax.set_xlim(0, 10)
ax.set_ylim(0.3, 1.85)
ax.set_xticks([])
ax.set_yticks([])
ax.set_xlabel("Време излагања стресору")
ax.set_ylabel("Отпорност организма")
ax.spines[["top", "right"]].set_visible(False)
fig.tight_layout()
fig.savefig("slika1.png")
print("ok")
