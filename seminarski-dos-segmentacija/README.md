# Metode segmentacije slike – detekcija ivica, pragovi, rast regiona i watershed

Projektni zadatak (seminarski rad) iz predmeta **Digitalna obrada signala, slike i govora**, tema 26.

- Student: Vladica Rizić, broj indeksa 175/26
- Mentor: Milija Pavlović, asistent
- Pismo: ćirilica; format po Uputstvu za izradu projektnih radova (Times New Roman 12, prored 1,15, formule kao Word Equation, kod Consolas 9)
- Obim: 41 strana

## Fajlovi

| Fajl | Šta je |
|---|---|
| `Vladica Rizic - Segmentacija slike.docx` | rad u Wordu (predaje se) |
| `Vladica Rizic - Segmentacija slike.pdf` | isti rad u PDF-u, za pregled |
| `kod/` | ceo MATLAB kod iz poglavlja ЛИСТИНГ i tri test slike |
| `slike/` | slike umetnute u rad |
| `tekst.txt`, `meta.json` | izvor rada za generator `../dos-alat/gradi.py` |

## Pokretanje primera

Sve datoteke iz `kod/` moraju biti u istom folderu. U MATLAB-u (Image Processing Toolbox) se pokreće skripta po imenu, na primer `primer3_globalni_prag`. Rezultati se upisuju u folder `kod/rezultati`.

| Skripta | Šta pokazuje |
|---|---|
| `primer1_ivice` | Sobel, Prewitt, Roberts, LoG i Canny na slici kamere |
| `primer2_ivice_sum` | F-mera detektora ivica za pet nivoa šuma (sintetička slika) |
| `primer3_globalni_prag` | iterativni i Otsuov prag na slici novčića |
| `primer4_sum_zagladjivanje` | zaglađivanje pre Otsuovog praga |
| `primer5_lokalni_prag` | neravnomerno osvetljenje: globalni i lokalni prag, kompenzacija |
| `primer6_rast_regiona` | rast regiona iz semena na slici kamere |
| `primer7_watershed_binarni` | razdvajanje krugova i jezgara ćelija koji se dodiruju |
| `primer8_watershed_gradijent` | watershed gradijenta, prekomerna segmentacija i markeri |

Primeri su pokrenuti u GNU Octave 8.4 sa paketom image 2.14 (u Octave-u prvo `pkg load image`). Brojevi u radu su iz tog pokretanja. Pre odbrane primere treba pokrenuti i u MATLAB-u: brojevi se mogu neznatno razlikovati, jer generatori slučajnih brojeva i automatski izbor praga u funkciji `edge` nisu isti u ta dva okruženja. Primer 6 u Octave-u traje nekoliko sekundi po regionu.

## Test slike

Sve tri slike su iz zbirke biblioteke scikit-image:
- `kamera.png` (fotograf sa kamerom, 512×512): javno vlasništvo (CC0).
- `novcici.png` (stari novčići, 303×384): Brooklyn Museum, bez poznatih autorskih ograničenja.
- `mitoza.png` (fluorescentna slika jezgara ćelija, 512×512): David Root, CC0.

## Provera izvora

| Izvor | Kako je provereno |
|---|---|
| Gonzalez, Woods, Eddins, *Digital Image Processing Using MATLAB*, 3. izd., pogl. 11 | udžbenik koji je poslat; svaka teza iz knjige ima navedenu stranu (str. 633–716) |
| Pal i Pal 1993; Marr i Hildreth 1980; Canny 1986; Sezgin i Sankur 2004; Ridler i Calvard 1978; Otsu 1979; Bradley i Roth 2007; Sauvola i Pietikäinen 2000; Adams i Bischof 1994; Vincent i Soille 1991; Meyer 1994; Ronneberger i dr. 2015 | podaci o radu (časopis, volumen, strane, DOI) provereni u bazi Crossref; navode se samo glavne ideje radova, koje opisuje i udžbenik |
| GNU Octave priručnik, izd. 8 | naslovna strana PDF priručnika |
| van der Walt i dr. 2014 (scikit-image) | Crossref, DOI 10.7717/peerj.453 |

Svi brojevi u poglavlju 6 dobijeni su pokretanjem koda iz `kod/`.
