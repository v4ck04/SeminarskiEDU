# Savremene tehnike restauracije – Vinerov filter i regularizacione metode

Projektni zadatak (seminarski rad) iz predmeta **Digitalna obrada signala, slike i govora**, tema 14.

- Student: Vladica Rizić, broj indeksa 175/26
- Mentor: Milija Pavlović, asistent
- Pismo: ćirilica; format po Uputstvu za izradu projektnih radova (Times New Roman 12, prored 1,15, formule kao Word Equation, kod Consolas 9)
- Obim: 40 strana

## Fajlovi

| Fajl | Šta je |
|---|---|
| `Vladica Rizic - Restauracija slike.docx` | rad u Wordu (predaje se) |
| `Vladica Rizic - Restauracija slike.pdf` | isti rad u PDF-u, za pregled |
| `kod/` | ceo MATLAB kod iz poglavlja ЛИСТИНГ i dve test slike |
| `slike/` | slike umetnute u rad |
| `tekst.txt`, `meta.json` | izvor rada za generator `../dos-alat/gradi.py` |

## Pokretanje primera

Sve datoteke iz `kod/` moraju biti u istom folderu. U MATLAB-u (Image Processing Toolbox) se pokreće skripta po imenu, na primer `primer3_vajner`. Rezultati (slike i tabele brojeva) upisuju se u folder `kod/rezultati`.

Primeri su pokrenuti u GNU Octave 8.4 sa paketom image 2.14 (u Octave-u prvo `pkg load image`). Brojevi u radu su iz tog pokretanja. Pre odbrane primere treba pokrenuti i u MATLAB-u: brojevi se mogu neznatno razlikovati, jer generatori slučajnih brojeva nisu isti u ta dva okruženja.

## Test slike

Obe slike su iz zbirke biblioteke scikit-image:
- `kamera.png` (fotograf sa kamerom, 512×512): javno vlasništvo (CC0).
- `sat_pokret.png` (zidni sat zamućen pomeranjem kamere): javno vlasništvo.

## Provera izvora

| Izvor | Kako je provereno |
|---|---|
| Gonzalez, Woods, Eddins, *Digital Image Processing Using MATLAB*, 3. izd. | udžbenik koji je poslat; svaka teza iz knjige ima navedenu stranu |
| Tikhonov i Arsenin 1977; Wiener 1949 | klasične knjige, tekst nije čitan; navode se samo opšte poznate teze |
| Banham i Katsaggelos 1997; Wang i dr. 2004 (SSIM); Hansen 1992; Hunt 1973; Rudin, Osher, Fatemi 1992; Goldstein i Osher 2009; Boyd i dr. 2011; Richardson 1972; Lucy 1974; Zhang i dr. 2017 | podaci o radu (časopis, volumen, strane, DOI) provereni u bazi Crossref; navode se glavne ideje radova |
| GNU Octave priručnik, izd. 8 | naslovna strana PDF priručnika |
| van der Walt i dr. 2014 (scikit-image) | Crossref, DOI 10.7717/peerj.453 |

Svi brojevi u poglavlju 5 dobijeni su pokretanjem koda iz `kod/` i provereni ponovnim pokretanjem.
