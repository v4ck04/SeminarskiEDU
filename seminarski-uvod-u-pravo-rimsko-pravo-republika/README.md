# Seminarski rad: Rimsko pravo u doba republike

Predmet: Uvod u pravo. Student: Anastasija Ristić, broj indeksa P149/2026 (u zahtevu napisano ćiriličnim „п149/2026“). Mentor: doc. dr Miljan Žižić. Fakultet: Poslovni i pravni fakultet (pretpostavljeno: Univerzitet „MB“), Niš. Godina: 2026.

- `Anastasija Ristic - Rimsko pravo u doba republike.docx`: rad za predaju (MS Word).
- `Anastasija Ristic - Rimsko pravo u doba republike.pdf`: pregled preloma (LibreOffice).

## Pre predaje proveriti

- Naziv univerziteta i grad na naslovnoj strani. U zahtevu je naveden samo „poslovni i pravni fakultet“; sajt fakulteta nije bio dostupan, pa je upisan Univerzitet „MB“; grad je Niš.
- Ime profesora: napisano je „Miljan Žižić“ (u zahtevu „Zizic“, bez dijakritika); zvanje doc. dr dopisano na zahtev.
- U Word-u kliknuti na sadržaj i pritisnuti F9 ako se brojevi strana razlikuju.

## Format

Isti kao raniji radovi za Uvod u pravo (FLV šablon): latinica, A4, Times New Roman 12, prored 1,5, margine 2,5 cm, obostrano poravnanje, fusnote TNR 10. Zaključak i literatura počinju na posebnoj strani. Ukupno 20 strana (naslovna, sadržaj i 18 numerisanih), 4 tabele, 133 fusnote, 10 jedinica literature. Latinski navodi prevedeni su u tekstu, a izvorni tekstovi citirani su po standardnim oznakama (knjiga, poglavlje, paragraf).

## Provera izvora

| Izvor | Kako je provereno |
|---|---|
| Pomponije, D. 1.2.2 | Latinski tekst (The Latin Library); § 3–43 |
| Gaj, *Institucije* | Latinski tekst; 1.1–1.6, 1.55, 3.223–224, 4.12–14, 4.21, 4.30 |
| Tit Livije, *Ab urbe condita* | Latinski tekst; 2.1, 3.34, 3.37, 6.1, 6.42 |
| Polibije, *Istorije* VI | Engleski prevod Paton (Loeb 1923, LacusCurtius); 11–18 |
| Gerkens, *Introduction to Roman Law* (2024–2025) | Pun tekst (ORBi, Liège); str. 3–8, 20–23 |
| Jaramaz Reskušić (2018), Zbornik PFZ 68(3–4) | Pun tekst i metapodaci Hrčka; str. 337–352 |
| Jaramaz-Reskušić (2011), Zbornik PFZ 61(2) | Pun tekst i metapodaci Hrčka; str. 546–555 |
| Jaramaz Reskušić, Medančić (2006), Pravnik 40(82) | Pun tekst i metapodaci Hrčka; str. 72 |
| Kovačević (2019), Pravo – teorija i praksa 36(1–3) | Pun tekst i Crossref (DOI 10.5937/ptp1901031K); str. 31–39 |
| Šarac, Lučić (2008), Zbornik PF Split 45(3) | Pun tekst i metapodaci Hrčka; str. 450–453 |

Napomena: naslov članka Kovačević naveden je onako kako je štampan („Intestansko“).

## Ponovna izrada

```
node build.js prolaz1.docx            # LibreOffice -> PDF, pages.py -> strane.json
node build.js prolaz2.docx strane.json
python3 tocfield.py prolaz2.docx konacno.docx
```
