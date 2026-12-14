# Seminarski rad: Cirkularno preduzetništvo kao element konkurentnosti preduzeća

BAPUSS, Beograd. Predmet: Preduzetništvo. Student: Veljko Pavlović, 1B1/0057/25. Mentor: Prof. dr Tijana Milanović. Tema 3 sa spiska koji je poslala profesorka.

- `Veljko Pavlovic - Cirkularno preduzetnistvo i konkurentnost.docx`: rad u Word formatu.
- `Veljko Pavlovic - Cirkularno preduzetnistvo i konkurentnost.pdf`: rad u PDF formatu.

## Naslovna strana

- **Predmet:** Preduzetništvo.
- **Mentor:** Prof. dr Tijana Milanović. Sajt BPA je navodi kao nastavnicu predmeta Preduzetništvo sa doktoratom (PhD); zvanje „profesor“ upisano je prema podatku od korisnika.

## Zahtevi profesorke i kako su ispunjeni

| Zahtev | Stanje |
|---|---|
| Do 15 strana | 12 strana ukupno (naslovna, sadržaj, 9 strana teksta, literatura) |
| 7–8 stranih referenci | 8 stranih: Ellen MacArthur Foundation, Eurostat, Lewandowski, Rizos et al., Dantas et al., Batista-Canino et al., Alfirević et al., Porter i van der Linde; uz to 2 domaća izvora |
| Fusnota posle svakog pasusa | Svih 42 pasusa završava fusnotom (ukupno 58 fusnota) |

## Format (BAPUSS, kao prethodni radovi)

Ćirilica, A4, margine 2,5 cm, prored 1, Times New Roman 12, obostrano poravnanje. Fusnote TNR 10; prvo navođenje u punom obliku, zatim skraćeno, a uzastopno „Исто.“ Numeracija strana počinje od Uvoda. Dve slike (podaci Eurostat-a) i dve tabele, sa nazivom i izvorom. Literatura je numerisana, prvo izvor na ćirilici, zatim latinični azbučnim redom.

## Provera izvora

| Izvor | Kako je provereno |
|---|---|
| Ellen MacArthur Foundation (2026) | Stranica preuzeta 09.12.2026; definicija, tri načela, „take-make-waste“ |
| Eurostat (2026), cei_srm030 | Podaci preuzeti preko API-ja (ažurirano 30.11.2026, sačuvano u `eurostat_cei_srm030.json`); obe slike se crtaju iz tog fajla |
| Lewandowski (2016), Sustainability | Pun tekst (PDF, MDPI); str. 1–2, 6, 20–22 |
| Rizos et al. (2016), Sustainability | Pun tekst (PDF, MDPI); str. 1–2, 8–11, 14; procenti u Tabeli 2 sa str. 10 |
| Dantas et al. (2022), JOItmc | Pun tekst (PDF, MDPI); str. 1–3, 10–11 |
| Batista-Canino et al. (2025), Sustainability | Pun tekst (PDF); str. 1 i 14 |
| Alfirević et al. (2025), Sustainability | Pun tekst (PDF, MDPI); str. 1, 5, 6, 10 |
| Porter, van der Linde (1995), JEP | Samo apstrakt (RePEc); navodi se samo osnovna teza o inovacijama koje nadoknađuju troškove |
| Ministarstvo (2016), brošura uz podršku OEBS | Pun tekst (PDF sa osce.org); štampana strana = strana PDF-a minus 2; primeri Feplo, Brzan plast, Strauss Adriatic, str. 27–31 i 37–39 |
| Ugrinov et al. (2025), IIZS 2025 | Pun tekst (PDF, SCIndeks); str. 255, 259, 260 |

Napomene:
- U Eurostat-ovim podacima za ovaj pokazatelj nema vrednosti za Srbiju, pa rad to navodi i ne pravi poređenje.
- Godina brošure Ministarstva (2016) zaključena je iz sadržaja (događaji do oktobra 2016, planovi za 2017); u samom PDF-u godina nije navedena.
- Podatak Eurostat-a za 2025. nosi oznaku „i“ (videti metapodatke), pa Slika 1 i tekst idu do 2024. godine.

## Ponovna izrada

```
python3 slike.py
node build.js prolaz1.docx            # pa LibreOffice -> PDF, pages.py -> strane.json
node build.js prolaz2.docx strane.json
python3 tocfield.py prolaz2.docx konacno.docx
python3 fusnote_word.py konacno.docx "Veljko Pavlovic - Cirkularno preduzetnistvo i konkurentnost.docx"   # fusnote zapisane kao u Word-u
```
