# Seminarski rad: Normalnost u mentalnoj higijeni, stres i frustracije u funkcionisanju ličnosti

VZŠ „Visan“, Beograd. Predmet: Higijena i zdravstveno vaspitanje. Student: Aleksandra Đurić, 75-II/2026. Mentor: Prof. dr med. spec. Snežana Pakić.

- `Aleksandra Djuric - Normalnost u mentalnoj higijeni, stres i frustracije.docx`: rad u Word formatu.
- `Aleksandra Djuric - Normalnost u mentalnoj higijeni, stres i frustracije.pdf`: rad u PDF formatu.

Naslov mejla prema Vodiču: `Higijena i zdravstveno vaspitanje, Aleksandra Djuric, 75-II/2026, Normalnost u mentalnoj higijeni, stres i frustracije u funkcionisanju licnosti`.

## Format (prema Vodiču VZŠ „Visan“, isto kao prethodni radovi)

Logo škole na naslovnoj strani. Ćirilica, Times New Roman 12, prored 1,5, margine 2,5 cm, obostrano poravnanje. Naslovna strana i sadržaj nisu numerisani; numeracija od Uvoda, dole desno. Zaključak i literatura počinju na posebnoj strani. Slika i tabela sa nazivom i izvorom. Citiranje (Autor, godina), literatura azbučnim redom u originalnom pismu, rad u trećem licu. Ukupno 10 strana, oko 2.000 reči, 16 izvora, 1 slika i 1 tabela.

Naslov je dug, pa je na naslovnoj strani u tri reda (veličina 18 umesto 20).

## Provera izvora

| Izvor | Kako je provereno |
|---|---|
| Sandić (2019), Psymedica | Pun tekst (PDF); kriterijumi normalnosti, primeri, lična patnja |
| Subotić (2018), Engrami | Pun tekst (PDF); uzorak 200, 39 i 14 osobina, tri komponente |
| Živanović, Petrov-Kiurski (2022), Engrami | Pun tekst (PDF); podaci za HMP Beograd i Istraživanje zdravlja stanovništva Srbije 2019. |
| World Health Organization (2026), Mental health | Stranica SZO (ažurirana 11. 9. 2026); definicija, faktori rizika, „više od milijardu“ |
| Galderisi et al. (2015), World Psychiatry | Metapodaci (Crossref) i opis definicije; navodi se samo opšta ideja definicije |
| Selye (1936), Nature | Metapodaci (Crossref) i sekundarni opisi tri faze; Slika 1 je šema, ne izmereni podaci |
| Folkman et al. (1986), JPSP | Pun tekst (PDF); primarna i sekundarna procena, 98%, 85 parova, ishodi |
| Holmes, Rahe (1967) i Wallace et al. (2023) | Pun tekst Wallace et al. (PMC); originalne težine i nove procene u Tabeli 1, uzorci 394 i 540, granica od 9% |
| Berkowitz (1989), Psychological Bulletin | Apstrakt (Europe PMC) |
| Dollard et al. (1939), Jahoda (1958), Lazarus, Folkman (1984), Lewin (1935), Selye (1974), Freud, A. (1946) | Klasične knjige; navode se samo opšte poznate teze (hipoteza frustracije i agresije, šest Jahodinih kriterijuma, definicija stresa i suočavanja, tri tipa konflikta, eustres i distres, mehanizmi odbrane) |

Napomena: podaci o Srbiji (2,1% i 4,1% stanovništva sa simptomima depresije) preuzeti su iz rada Živanović i Petrov-Kiurski (2022), jer izveštaj Instituta „Batut“ nije mogao da se preuzme.

## Ponovna izrada

```
python3 slika1.py
node build.js prolaz1.docx            # pa LibreOffice -> PDF, pages.py -> strane.json
node build.js prolaz2.docx strane.json
python3 tocfield.py prolaz2.docx konacno.docx
```
