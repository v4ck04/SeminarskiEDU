# Zdravstvena nega, sestrinska profesija, sestrinstvo – profesija i/ili vokacija i modeli i metode organizacije zdravstvene nege

Seminarski rad, predmet Zdravstvena nega, VZŠ „Visan“. Student: Aleksandra Đurić 75-II/2026. Mentor: dr sci. med. Aleksandra Krstić.

- `Aleksandra Djuric - Profesija i modeli nege.docx` i `.pdf`: gotov rad (10 strana)
- `sadrzaj.js`: tekst i literatura; `build.js`, `pages.py`, `tocfield.py`: izrada; `slika1.py`: grafikon

Naslov mejla po Vodiču: `Zdravstvena nega, Aleksandra Djuric, 75-II/2026, Zdravstvena nega, sestrinska profesija, sestrinstvo – profesija i/ili vokacija i modeli i metode organizacije zdravstvene nege`

Primeri bolesnika i odeljenja u tekstu su zamišljeni i tako su i označeni.

## Provera izvora

| Izvor | Šta je pročitano |
|---|---|
| Stojadinov-Ilić, 2015 | tekst korišćenih poglavlja (udžbenik), str. 11–61 |
| World Health Organization, 2025 | ceo tekst vesti |
| Santrić, 1990 | ceo tekst |
| International Council of Nurses, 2021 i 2025 | tekst sa sajta ICN |
| Živanović i sar., 2021 | apstrakt |
| Aiken et al., 2014 | apstrakt |
| Fernandez et al., 2012 | apstrakt |
| Butler et al., 2019 | apstrakt |

## Ponovna izrada

```
python3 slika1.py
node build.js prolaz1.docx            # u PDF, pa: python3 pages.py prolaz1.pdf prolaz1.docx.toc.json strane.json
node build.js prolaz2.docx strane.json
python3 tocfield.py prolaz2.docx konacno.docx
```
