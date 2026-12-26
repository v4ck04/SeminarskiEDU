# Zdravstvena nega bolesnika u terminalnoj fazi bolesti

Seminarski rad, predmet Zdravstvena nega, VZŠ „Visan“. Student: Aleksandra Đurić 75-II/2026. Mentor: dr sci. med. Aleksandra Krstić.

- `Aleksandra Djuric - Nega u terminalnoj fazi.docx` i `.pdf`: gotov rad (10 strana)
- `sadrzaj.js`: tekst i literatura; `build.js`, `pages.py`, `tocfield.py`: izrada; `slika1.py`: grafikon

Naslov mejla po Vodiču: `Zdravstvena nega, Aleksandra Djuric, 75-II/2026, Zdravstvena nega bolesnika u terminalnoj fazi bolesti`

Primeri bolesnika i odeljenja u tekstu su zamišljeni i tako su i označeni.

## Provera izvora

| Izvor | Šta je pročitano |
|---|---|
| Stojadinov-Ilić, 2015 | tekst korišćenih poglavlja (udžbenik), str. 50–51, 150–170, 180–189 |
| World Health Organization, 2020 | ceo tekst stranice |
| Zakon o zdravstvenoj zaštiti, 2019 | tekst zakona (čl. 65, 74–75, 203, 205) |
| Zakon o pravima pacijenata, 2013 | tekst zakona (čl. 28) |
| Đukanović, Bogdanović Vasić, 2020 | ceo tekst; broj časopisa 81 prema Crossref-u, a DOI upućuje na 80 |
| Temel et al., 2010 | apstrakt |
| Gomes et al., 2013 | apstrakt |
| Chan et al., 2016 | apstrakt |
| Radbruch et al., 2020 | apstrakt |
| Stroebe et al., 2017 | apstrakt |

## Ponovna izrada

```
python3 slika1.py
node build.js prolaz1.docx            # u PDF, pa: python3 pages.py prolaz1.pdf prolaz1.docx.toc.json strane.json
node build.js prolaz2.docx strane.json
python3 tocfield.py prolaz2.docx konacno.docx
```
