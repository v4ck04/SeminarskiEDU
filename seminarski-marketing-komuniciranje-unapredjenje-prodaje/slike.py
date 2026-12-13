# Слике за семинарски рад „Унапређење продаје: појам и врсте“ (Liberation Serif ≈ Times New Roman).
import matplotlib
matplotlib.use("Agg")
import matplotlib.pyplot as plt
from matplotlib.patches import FancyBboxPatch
plt.rcParams["font.family"] = "Liberation Serif"

def box(ax, x, y, w, h, text, fc="#FFFFFF", bold=False, fs=11):
    ax.add_patch(FancyBboxPatch((x, y), w, h, boxstyle="round,pad=0.02,rounding_size=0.06", fc=fc, ec="#333333", lw=1))
    ax.text(x + w / 2, y + h / 2, text, ha="center", va="center", fontsize=fs, fontweight="bold" if bold else "normal", linespacing=1.2)

def line(ax, x1, y1, x2, y2):
    ax.plot([x1, x2], [y1, y2], color="#333333", lw=1)

# ---------- Слика 1: подела унапређења продаје према циљној групи (уџбеник, стр. 229–230) ----------
fig, ax = plt.subplots(figsize=(8.2, 3.9), dpi=200)
ax.set_xlim(0, 16.4); ax.set_ylim(0.9, 9.2); ax.axis("off")
box(ax, 5.2, 7.9, 6.0, 1.0, "Унапређење продаје", fc="#D9D9D9", bold=True, fs=12)
cols = [
    (0.3, "Усмерено на\nфиналне потрошаче",
     "бесплатни узорци\nкупони\nпремије\nповраћаји\nнаградне игре\nбонус паковања\nснижења цена\nбесплатне пробе\nдемонстрације\nспонзорство догађаја"),
    (5.8, "Усмерено на\nтрговину",
     "попусти и бонуси\nбесплатна роба\nнаградна такмичења\nстимулација у малопродаји\nпрограми обуке\nкооперативна пропаганда\nконвенције и сајмови\nизлагање на месту продаје"),
    (11.3, "Усмерено на\nпродајно особље",
     "бонуси\nсајмови\nпродајне изложбе\nи састанци\nпрограми обуке\nстимулација\nнаградна такмичења\nпосебни промотивни\nматеријали"),
]
line(ax, 8.2, 7.9, 8.2, 7.45); line(ax, 2.7, 7.45, 13.7, 7.45)
for x, t, d in cols:
    line(ax, x + 2.4, 7.45, x + 2.4, 7.0)
    box(ax, x, 5.9, 4.8, 1.1, t, fc="#EDEDED", bold=True, fs=11)
    line(ax, x + 2.4, 5.9, x + 2.4, 5.5)
    box(ax, x, 1.0, 4.8, 4.5, d, fc="#FFFFFF", fs=10.5)
fig.subplots_adjust(left=0.01, right=0.99, top=0.99, bottom=0.01)
fig.savefig("slika1.png"); plt.close(fig)

# ---------- Слика 2: извори повећања продаје услед промоције (Gupta, 1988; Bell et al., 1999) ----------
fig, ax = plt.subplots(figsize=(7.4, 2.7), dpi=200)
names = ["Gupta (1988):\nмлевена кафа", "Bell и сар. (1999):\n173 бренда у 13 категорија"]
sec = [84, 75]
pri = [16, 25]
y = [1, 0]
ax.barh(y, sec, color="#5A5A5A", height=0.5, label="Промена бренда (секундарна тражња)")
ax.barh(y, pri, left=sec, color="#C8C8C8", height=0.5, label="Убрзање куповине и залихе (примарна тражња)")
for yi, s, p in zip(y, sec, pri):
    ax.text(s / 2, yi, f"{s}%", ha="center", va="center", fontsize=11, color="white", fontweight="bold")
    ax.text(s + p / 2, yi, f"{p}%", ha="center", va="center", fontsize=11, color="#222222", fontweight="bold")
ax.set_yticks(y, names, fontsize=10.5)
ax.set_xlim(0, 100); ax.set_xlabel("Удео у повећању продаје, односно у ценовној еластичности (%)", fontsize=10)
ax.tick_params(axis="x", labelsize=10)
for s in ("top", "right"): ax.spines[s].set_visible(False)
ax.legend(loc="upper center", bbox_to_anchor=(0.42, -0.32), ncol=2, frameon=False, fontsize=9.5)
fig.tight_layout(); fig.savefig("slika2.png"); plt.close(fig)

# ---------- Слика 3: просечно слагање испитаника у Србији (Urošević, Dukić, 2024, стр. 106) ----------
fig, ax = plt.subplots(figsize=(7.4, 3.3), dpi=200)
metode = ["Попуст", "Бонус паковање", "Бесплатан узорак", "Купон"]
dobra = [5.94, 5.49, 5.09, 5.06]
ranije = [5.79, 5.16, 4.93, 5.13]
x = range(len(metode)); w = 0.36
b1 = ax.bar([i - w / 2 for i in x], dobra, w, color="#4A4A4A", label="„Осећам да сам обавио/ла добру куповину“")
b2 = ax.bar([i + w / 2 for i in x], ranije, w, color="#A6A6A6", label="„Наводи ме да купим пре него што сам планирао/ла“")
for bars in (b1, b2):
    for b in bars:
        ax.text(b.get_x() + b.get_width() / 2, b.get_height() + 0.06, f"{b.get_height():.2f}".replace(".", ","), ha="center", va="bottom", fontsize=9.5)
ax.set_xticks(list(x), metode, fontsize=10.5)
ax.set_ylim(1, 7); ax.set_ylabel("Аритметичка средина (1–7)", fontsize=10)
ax.tick_params(axis="y", labelsize=10)
for s in ("top", "right"): ax.spines[s].set_visible(False)
ax.legend(loc="upper center", bbox_to_anchor=(0.5, -0.12), ncol=2, frameon=False, fontsize=9.5)
fig.tight_layout(); fig.savefig("slika3.png"); plt.close(fig)
print("ok")
