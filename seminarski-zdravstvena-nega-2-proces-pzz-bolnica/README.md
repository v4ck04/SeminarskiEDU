# Proces zdravstvene nege, zdravstvena nega u primarnoj zdravstvenoj zaštiti i u kliničko-bolničkim uslovima

Seminarski rad, predmet Zdravstvena nega, VZŠ „Visan“. Student: Aleksandra Đurić 75-II/2026. Mentor: dr sci. med. Aleksandra Krstić.

- `Aleksandra Djuric - Proces zdravstvene nege.docx` i `.pdf`: gotov rad (10 strana)
- `sadrzaj.js`: tekst i literatura; `build.js`, `pages.py`, `tocfield.py`: izrada; `slika1.py`: grafikon

Naslov mejla po Vodiču: `Zdravstvena nega, Aleksandra Djuric, 75-II/2026, Proces zdravstvene nege, zdravstvena nega u primarnoj zdravstvenoj zaštiti i u kliničko-bolničkim uslovima`

Primeri bolesnika i odeljenja u tekstu su zamišljeni i tako su i označeni.

## Provera izvora

| Izvor | Šta je pročitano |
|---|---|
| Stojadinov-Ilić, 2015 | tekst korišćenih poglavlja (udžbenik), str. 73–141 |
| World Health Organization, 2025 | ceo tekst stranice |
| Zakon o zdravstvenoj zaštiti, 2019 | tekst zakona (čl. 24, 65, 68, 74–75) |
| Müller-Staub et al., 2006 | apstrakt |
| Jovanović i sar., 2025 | apstrakt |
| Žigić i sar., 2026 | apstrakt |
| Aiken et al., 2014 | apstrakt |
| Gonçalves-Bradley et al., 2022 | apstrakt |

## Ponovna izrada

```
python3 slika1.py
node build.js prolaz1.docx            # u PDF, pa: python3 pages.py prolaz1.pdf prolaz1.docx.toc.json strane.json
node build.js prolaz2.docx strane.json
python3 tocfield.py prolaz2.docx konacno.docx
```
