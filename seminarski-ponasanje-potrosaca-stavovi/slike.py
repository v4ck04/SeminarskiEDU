# Слике за семинарски рад „Ставови потрошача“ (Liberation Serif ≈ Times New Roman).
import matplotlib
matplotlib.use("Agg")
import matplotlib.pyplot as plt
from matplotlib.patches import FancyBboxPatch
plt.rcParams["font.family"] = "Liberation Serif"


def box(ax, x, y, w, h, text, fc="#FFFFFF", bold=False, fs=11):
    ax.add_patch(FancyBboxPatch((x, y), w, h, boxstyle="round,pad=0.02,rounding_size=0.08", fc=fc, ec="#333333", lw=1))
    ax.text(x + w / 2, y + h / 2, text, ha="center", va="center", fontsize=fs,
            fontweight="bold" if bold else "normal", linespacing=1.25)


def arrow(ax, x1, y1, x2, y2, style="->", ls="-"):
    ax.annotate("", xy=(x2, y2), xytext=(x1, y1),
                arrowprops=dict(arrowstyle=style, color="#333333", lw=1.1, linestyle=ls))


# ---------- Слика 1: ABC модел става ----------
fig, ax = plt.subplots(figsize=(8.0, 3.4), dpi=200)
ax.set_xlim(0, 16); ax.set_ylim(0, 6.8); ax.axis("off")
box(ax, 6.0, 2.6, 4.0, 1.6, "СТАВ\nпрема производу", fc="#D9D9D9", bold=True, fs=12)
box(ax, 0.2, 4.4, 5.4, 2.2, "Когнитивна компонента (C)\nуверења и знања\nо атрибутима и користима", fc="#F2F2F2", fs=11)
box(ax, 10.4, 4.4, 5.4, 2.2, "Афективна компонента (A)\nосећања: допадање\nили недопадање", fc="#F2F2F2", fs=11)
box(ax, 5.3, 0.1, 5.4, 2.0, "Конативна компонента (B)\nнамера: купити, избећи,\nкористити, препоручити", fc="#F2F2F2", fs=11)
arrow(ax, 5.6, 5.2, 6.0, 4.0, "<->"); arrow(ax, 10.4, 5.2, 10.0, 4.0, "<->"); arrow(ax, 8.0, 2.1, 8.0, 2.6, "<->")
fig.subplots_adjust(left=0.01, right=0.99, top=0.99, bottom=0.01)
fig.savefig("slika1.png"); plt.close(fig)

# ---------- Слика 2: теорија планираног понашања (Ajzen, 1991) ----------
fig, ax = plt.subplots(figsize=(8.0, 3.37), dpi=200)
ax.set_xlim(0, 16); ax.set_ylim(0, 6.74); ax.axis("off")
box(ax, 0.2, 4.6, 5.0, 1.6, "Став према\nпонашању", fc="#F2F2F2", fs=11.5)
box(ax, 0.2, 2.55, 5.0, 1.6, "Субјективна\nнорма", fc="#F2F2F2", fs=11.5)
box(ax, 0.2, 0.5, 5.0, 1.6, "Опажена контрола\nпонашања", fc="#F2F2F2", fs=11.5)
box(ax, 7.3, 2.55, 3.4, 1.6, "Намера", fc="#D9D9D9", bold=True, fs=12)
box(ax, 12.6, 2.55, 3.2, 1.6, "Понашање\n(куповина)", fc="#D9D9D9", bold=True, fs=11.5)
arrow(ax, 5.2, 5.4, 7.3, 3.75); arrow(ax, 5.2, 3.35, 7.3, 3.35); arrow(ax, 5.2, 1.3, 7.3, 2.95)
arrow(ax, 10.7, 3.35, 12.6, 3.35)
arrow(ax, 5.2, 1.0, 14.2, 2.55, ls="--")
ax.text(10.6, 1.25, "директан утицај опажене контроле", fontsize=9.5, ha="center", color="#333333")
fig.subplots_adjust(left=0.01, right=0.99, top=0.99, bottom=0.01)
fig.savefig("slika2.png"); plt.close(fig)

# ---------- Слика 3: CET скор по сегментима (Marinković et al., 2011) ----------
seg = ["Село", "Град", "Мушкарци", "Жене", "18–31", "32–45", "46 и више"]
val = [72.00, 60.55, 68.50, 59.74, 58.45, 68.0, 73.1]
grp = ["Место становања", "Пол", "Узраст (године)"]
x = [0, 1, 2.6, 3.6, 5.2, 6.2, 7.2]
fig, ax = plt.subplots(figsize=(8.0, 3.3), dpi=200)
bars = ax.bar(x, val, width=0.72, color="#8C8C8C", edgecolor="#333333", lw=0.8)
for xi, v in zip(x, val):
    ax.text(xi, v / 2, f"{v:.2f}".replace(".", ","), ha="center", va="center", fontsize=10, color="white", fontweight="bold")
ax.axhline(63.35, color="#333333", lw=1, ls="--", label="просек целог узорка (63,35)")
ax.legend(loc="upper center", frameon=False, fontsize=10, bbox_to_anchor=(0.5, 1.04))
ax.set_xticks(x); ax.set_xticklabels(seg, fontsize=10.5)
ax.set_ylim(0, 88); ax.set_ylabel("CET скор (17–119)", fontsize=10.5)
for gx, g in zip([0.5, 3.1, 6.2], grp):
    ax.text(gx, -15, g, ha="center", va="top", fontsize=10.5, fontweight="bold", transform=ax.transData)
ax.spines["top"].set_visible(False); ax.spines["right"].set_visible(False)
ax.tick_params(axis="y", labelsize=10)
fig.subplots_adjust(left=0.08, right=0.99, top=0.97, bottom=0.2)
fig.savefig("slika3.png"); plt.close(fig)
print("ok")
