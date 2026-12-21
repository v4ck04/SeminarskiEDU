// Mini projekat „Wolt“ kao lično iskustvo sa porudžbinom (latinica), za štampu umesto odgovora u udžbeniku.
// Oznake: { h1 }, { h2 }, { p }, { list: [...] }, { tab: { naslov, sirine, zaglavlje, redovi } }.
// **tekst** = podebljano, *tekst* = kurziv.

const meta = {
  predmet: "MINI PROJEKAT – MENADŽMENT KVALITETA",
  naslov: "Analiza i unapređenje kvaliteta usluge dostave hrane – primer kompanije Wolt",
  podaci: [
    ["Projektni tim:", "Veljko Pavlović, broj indeksa 1B1/0057/25"],
    ["Projektni zadatak:", "Ocena kvaliteta usluge: dostava hrane preko platforme Wolt (Srbija)"],
    ["Mentor:", "Prof. dr Zorana Antić"],
  ],
};

const telo = [
  { h1: "Uvod" },
  { p: "Za mini projekat izabrao sam uslugu dostave hrane preko aplikacije Wolt, koju koristim dva do tri puta mesečno, najčešće uveče posle predavanja. Rad sam uradio u četiri faze, kako je predviđeno obrascem mini projekta. U prvoj fazi postavio sam se u ulogu korisnika koji tek razmišlja o porudžbini i istražio šta mi je potrebno i šta Wolt nudi. U drugoj fazi sam u subotu, 19. decembra 2026. godine, naručio večeru i tokom cele porudžbine beležio vreme, stanje hrane i komunikaciju sa restoranom, dostavljačem i korisničkom podrškom. U trećoj i četvrtoj fazi preuzimam ulogu menadžera kvaliteta: upoređujem ono što sam očekivao sa onim što sam dobio i predlažem kako bi Wolt mogao da unapredi uslugu." },

  { h1: "FAZA 1 – Istraživanje za računarom (pre donošenja odluke o kupovini proizvoda ili korišćenja usluge)" },
  { h2: "1a) Sagledavanje potreba, zahteva i očekivanja korisnika proizvoda/usluge" },
  { p: "U ovoj fazi još ne ocenjujem kvalitet, već utvrđujem šta mi je potrebno i šta očekujem od usluge, pre nego što naručim." },
  { p: "**Potrebe.** Osnovna potreba zbog koje koristim dostavu je fiziološka: posle dugog dana potreban mi je topao obrok, a nemam vremena ni volje da kuvam. Druga je potreba za sigurnošću: hrana mora biti higijenski pripremljena i bezbedna za mene. Kod mene je ova potreba izraženija nego kod prosečnog korisnika, jer imam netoleranciju na laktozu i ne smem da jedem jela sa sirom, pavlakom i mlečnim sosovima. Treća potreba je ušteda vremena, jer vreme koje ne potrošim na kupovinu i kuvanje koristim za učenje. Prve dve potrebe odgovaraju nižim nivoima Maslovljeve hijerarhije potreba." },
  { p: "**Zahtevi.** Zahtevi su ono što konkretno tražim od pružaoca usluge i bez čega ne bih bio zadovoljan:" },
  { list: [
    "porudžbina treba da stigne za manje od 60 minuta od naručivanja;",
    "treba da dobijem tačno ono što sam naručio, u naručenoj količini;",
    "restoran treba da ispuni moju napomenu i izostavi sastojke sa mlekom;",
    "treba da mogu da platim platnom karticom;",
    "hrana treba da bude dostavljena do vrata stana;",
    "dostavljač treba da me pozove telefonom kada stigne, jer interfon u mojoj zgradi ne radi.",
  ] },
  { p: "**Očekivanja.** Očekivanja sam formirao na osnovu ranijih porudžbina i onoga što aplikacija prikazuje:" },
  { list: [
    "da dostava traje 30 do 45 minuta, koliko aplikacija obično prikazuje za restorane u mom kraju;",
    "da hrana stigne topla, a pakovanje zatvoreno i neoštećeno;",
    "da u svakom trenutku vidim u kojoj je fazi porudžbina i gde je dostavljač;",
    "da me aplikacija obavesti ako porudžbina kasni;",
    "da dostavljač bude ljubazan;",
    "da korisnička podrška, ako nešto nije u redu, odgovori za nekoliko minuta i ponudi rešenje.",
  ] },
  { p: "Zahteve i očekivanja namerno sam razdvojio. Zahtev je ono što bih mogao da reklamiram ako nije ispunjeno, na primer nepotpuna porudžbina. Očekivanje je ono čemu se nadam na osnovu iskustva, ali mi ga niko nije obećao, na primer dostava za 30 minuta. Standard ISO 9000:2015 zahtev definiše kao potrebu ili očekivanje koje je navedeno, opšte podrazumevano ili obavezno (ISO 9000:2015, tačka 3.6.4), pa i očekivanja koja korisnik ne izgovori, kao što je topla hrana, mogu postati deo zahteva." },

  { h2: "1b) Istraživanje dostupnih informacija potrebnih za donošenje odluke o kupovini proizvoda ili korišćenju usluge" },
  { p: "Pre porudžbine uporedio sam tri platforme za dostavu hrane koje rade u Beogradu: Glovo, Mr. D i Wolt. U sve tri aplikacije uneo sam svoju adresu i 18. decembra uveče pogledao koliko restorana brze hrane dostavlja do mene, kolika je procena vremena dostave, kolika je cena dostave i kako mogu da platim. Na Glovu je izbor restorana u mom kraju bio sličan, ali je za restorane koji su me zanimali procena dostave bila duža. Na Mr. D sam našao manje restorana brze hrane u blizini. Restoran sa burgerima iz kog sam hteo da naručim, udaljen oko 3 km od mog stana, bio je dostupan samo na Woltu, a Wolt je imao i najpregledniji prikaz menija i statusa porudžbine. Zato sam izabrao Wolt." },
  { p: "Zatim sam istražio šta Wolt nudi i obećava korisnicima:" },
  { list: [
    "**Meni i procena vremena.** Za svaki restoran aplikacija prikazuje meni sa fotografijama, opisima i cenama jela, kao i procenjeno vreme dostave. Za restoran koji sam izabrao procena je bila 35–45 minuta. Prema uslovima korišćenja, svako vreme prikazano u aplikaciji je samo procena, bez garancije da će porudžbina stići u tom roku (Wolt, 2025, tačka 10.1).",
    "**Napomene i praćenje.** Pri naručivanju može se ostaviti napomena za restoran i uputstvo za dostavljača, a posle naručivanja aplikacija prikazuje status porudžbine i položaj dostavljača na mapi.",
    "**Plaćanje.** Moguće je plaćanje karticom, a u Srbiji i gotovinom, do najvišeg iznosa navedenog u aplikaciji (Wolt, 2025, tačka 5.4).",
    "**Wolt+.** Pretplata košta 399 dinara mesečno i donosi dostavu bez naknade za porudžbine na udaljenosti do 4 km, ako vrednost korpe iz restorana iznosi najmanje 699 dinara. Prvih 30 dana je besplatno (Wolt, 2026).",
    "**Podrška i reklamacije.** Problem sa porudžbinom prijavljuje se korisničkoj podršci preko četa u aplikaciji. Odgovor na reklamaciju stiže najkasnije za osam dana, a rešenje najkasnije za 15 dana (Wolt, 2025, tačka 14.4).",
  ] },
  { p: "Wolt+ nisam aktivirao pre ove porudžbine, jer sam hteo da uslugu ocenim pod uobičajenim uslovima, kao korisnik bez pretplate." },

  { h2: "1v) Istraživanje dostupnih informacija koje se odnose na specifične potrebe, zahteve i očekivanja korisnika proizvoda ili usluge" },
  { p: "Moja specifična potreba proističe iz netolerancije na laktozu. Pre porudžbine moram da znam da li jelo sadrži mleko, sir, pavlaku ili mlečni sos i moram da mogu da tražim da se ti sastojci izostave. Ova potreba razlikuje me od prosečnog korisnika, pa sam je posebno istražio." },
  { p: "U meniju restorana koji sam izabrao opis pilećeg burgera glasio je: pileći file, čedar sir, zelena salata, paradajz i burger sos. Uz jelo nije bilo oznaka alergena, a nije pisalo ni od čega je napravljen burger sos. Prema uslovima korišćenja, korisnik sa alergijom ili posebnim režimom ishrane treba da se obrati partneru, odnosno restoranu, koji podatke o hrani daje na zahtev. Podatke o alergenima u aplikaciji objavljuju partneri za proizvode iz prodavnica, a ne i restorani za svoja jela (Wolt, 2025, tačka 3.2)." },
  { p: "U aplikaciji nisam našao način da pre porudžbine direktno pitam restoran šta sadrži sos. Jedina mogućnost bila je napomena za restoran, koja se šalje zajedno sa porudžbinom. Zaključio sam da Wolt omogućava da zahtev napišem, ali ne garantuje da će ga restoran pročitati i ispuniti, niti mi pre pripreme potvrđuje da je zahtev prihvaćen. Da li je napomena zaista ispoštovana proverio sam tokom porudžbine (tačka 2v)." },

  { h1: "FAZA 2 – Istraživanje na terenu (ocena ispunjenosti zahteva, procena karakteristika kvaliteta tokom upotrebe proizvoda ili korišćenja usluge)" },
  { p: "Porudžbinu sam napravio u subotu, 19. decembra 2026. godine, u 19.32 časova, sa svog telefona. Naručio sam iz restorana brze hrane udaljenog oko 3 km od stana: pileći burger (790 dinara), veliki pomfrit (330 dinara) i gazirani sok od 0,5 l (220 dinara). Vrednost porudžbine bila je 1.340 dinara, a naknada za dostavu 170 dinara, što je ukupno 1.510 dinara, plaćeno karticom. U napomeni za restoran napisao sam: „Bez sira i bez sosa, imam netoleranciju na laktozu. Hvala!“, a u uputstvu za dostavljača: „Interfon ne radi, molim vas pozovite me kada stignete. 4. sprat, stan 12.“ Tokom porudžbine pravio sam snimke ekrana i beležio vreme svake promene statusa (Tabela 1)." },
  { tab: {
    naslov: "Tabela 1. Tok moje porudžbine, 19. decembar 2026.",
    sirine: [15, 85],
    zaglavlje: ["Vreme", "Šta se desilo"],
    redovi: [
      ["19.32", "Poslao sam porudžbinu. Aplikacija je prikazala očekivanu dostavu oko 20.12."],
      ["19.34", "Restoran je prihvatio porudžbinu i počeo pripremu."],
      ["19.58", "Očekivano vreme dostave promenjeno je na 20.20, bez poruke o razlogu."],
      ["20.04", "Dostavljač je preuzeo porudžbinu u restoranu; njegovo kretanje pratio sam na mapi."],
      ["20.19", "Dostavljač me je pozvao telefonom ispred zgrade."],
      ["20.21", "Preuzeo sam porudžbinu na vratima stana, 49 minuta posle naručivanja."],
      ["20.26", "Primetio sam da nedostaje sok i prijavio problem u četu aplikacije."],
      ["20.33", "U čet se uključio operater korisničke podrške."],
      ["20.38", "Iznos od 220 dinara automatski mi je vraćen kao Wolt kredit, bez pitanja kako želim povraćaj."],
    ],
  } },

  { h2: "2a) Sagledavanje ispunjenosti potreba, zahteva i očekivanja korisnika proizvoda ili usluge" },
  { p: "U ovoj tački redom proveravam stavke iz tačke 1a." },
  { p: "**Potrebe.** Fiziološka potreba je ispunjena: dobio sam obrok u roku koji mi je odgovarao. Burger je stigao topao, ali je pomfrit bio mlak i omekšao. Potreba za sigurnošću je ispunjena, jer je kesa bila zatvorena nalepnicom restorana, a pakovanje neoštećeno. Ušteda vremena je ostvarena, jer sam tokom 49 minuta čekanja učio." },
  { p: "**Zahtevi.**" },
  { list: [
    "Dostava za manje od 60 minuta: ispunjeno, porudžbina je stigla za 49 minuta.",
    "Tačno ono što sam naručio: nije ispunjeno, jer je nedostajao sok; burger i pomfrit bili su ispravni.",
    "Ispunjena napomena restoranu: ispunjeno, burger je stigao bez sira i bez sosa (više u tački 2v).",
    "Plaćanje karticom: ispunjeno, naplaćeno je tačno 1.510 dinara, a potvrda je stigla na mejl.",
    "Dostava do vrata stana: ispunjeno.",
    "Poziv dostavljača: ispunjeno, dostavljač me je pozvao čim je stigao ispred zgrade.",
  ] },
  { p: "**Očekivanja.**" },
  { list: [
    "Dostava za 30–45 minuta: delimično ispunjeno, porudžbina je stigla za 49 minuta, četiri minuta posle gornje granice.",
    "Topla hrana i ispravno pakovanje: delimično ispunjeno, burger je bio topao, a pomfrit mlak.",
    "Praćenje porudžbine: ispunjeno, status i položaj dostavljača bili su vidljivi do kraja.",
    "Obaveštenje o kašnjenju: nije ispunjeno, procena je promenjena bez ikakvog objašnjenja.",
    "Ljubazan dostavljač: ispunjeno, pozdravio me je, proverio moje ime i poželeo mi prijatno.",
    "Brza podrška: ispunjeno, operater se javio za sedam minuta.",
  ] },
  { p: "Zaključujem da su moje osnovne potrebe ispunjene. Jedan zahtev, potpunost porudžbine, nije ispunjen, jedno očekivanje, obaveštenje o kašnjenju, takođe nije ispunjeno, a dva očekivanja, vreme dostave i temperatura hrane, ispunjena su samo delimično." },

  { h2: "2b) Sagledavanje tačnosti informacija o proizvodu ili usluzi" },
  { p: "Ova tačka nadovezuje se na tačku 1b. Proveravam da li su informacije koje sam pre porudžbine pronašao bile tačne." },
  { list: [
    "**Procena vremena.** Pri naručivanju aplikacija je prikazala dostavu oko 20.12, a porudžbina je stigla u 20.21, devet minuta kasnije. Procena je tokom porudžbine pomerena na 20.20 i ta druga procena bila je tačna u minut. Procena se, dakle, ažurira, ali korisnik ne saznaje zašto se menja. To je u skladu sa uslovima korišćenja, po kojima je vreme dostave samo procena.",
    "**Meni i cene.** Cene na računu bile su iste kao u meniju. Burger je izgledao kao na fotografiji, osim što nije imao sir, kako sam tražio.",
    "**Naknada za dostavu.** Naknada od 170 dinara bila je prikazana pre potvrde porudžbine i naplaćena u istom iznosu, bez dodatnih troškova.",
    "**Plaćanje.** U koraku plaćanja bili su ponuđeni kartica i gotovina, kao što piše u uslovima korišćenja.",
    "**Wolt+.** Pri plaćanju aplikacija mi je ponudila Wolt+ sa 30 dana besplatno, pod istim uslovima koji su objavljeni na sajtu. Moja porudžbina ispunjavala je oba uslova, jer je 1.340 dinara više od 699, a restoran je bliži od 4 km, pa bih sa pretplatom uštedeo 170 dinara. Pošto naručujem dva do tri puta mesečno, pretplata od 399 dinara isplatila bi mi se već od treće porudžbine u mesecu.",
    "**Podrška.** Čet sa podrškom bio je dostupan u aplikaciji, kako je navedeno.",
  ] },
  { p: "Zaključujem da su informacije koje Wolt objavljuje bile tačne. Jedina informacija koja se menjala bilo je vreme dostave. Wolt ga ne prikazuje kao obećanje, ali ga korisnik ipak tako doživljava." },

  { h2: "2v) Sagledavanje tačnosti informacija koje se odnose na specifične potrebe, zahteve i očekivanja korisnika proizvoda ili usluge" },
  { p: "Ova tačka nadovezuje se na tačku 1v. Burger je stigao bez sira i bez sosa, što znači da je restoran pročitao i ispunio moju napomenu. Međutim, to sam saznao tek kada sam otvorio kutiju. Ni restoran ni aplikacija nisu mi pre pripreme ili tokom nje potvrdili da je zahtev prihvaćen. Da napomena nije ispoštovana, saznao bih to tek kod kuće i ostao bih bez večere." },
  { p: "Uz pomfrit je stigla i mala posuda belog sosa, koju nisam naručio. Na njoj nije bilo oznake sastava, pa je nisam jeo, jer nisam mogao da proverim da li sadrži mleko. Ni opis burger sosa u meniju nije naveo sastojke. Informacije o sastavu jela, prema tome, nisu bile potpune, a za korisnika sa netolerancijom ili alergijom to je bitan nedostatak." },
  { p: "Zaključujem da je moja specifična potreba u ovoj porudžbini ispunjena zahvaljujući pažnji restorana, a ne sistemu koji to garantuje. Ne mogu da budem siguran da će napomena biti ispoštovana i sledeći put, niti u drugom restoranu." },

  { h2: "2g) Procenjivanje karakteristika kvaliteta proizvoda ili usluge" },
  { p: "Na osnovu potreba, zahteva i očekivanja iz prve faze izdvojio sam devet karakteristika kvaliteta i za svaku odredio šta smatram zadovoljavajućim nivoom. To su kriterijumi po kojima u tački 3b ocenjujem svoju porudžbinu." },
  { list: [
    "**Brzina dostave:** porudžbina stiže u okviru procene prikazane pri naručivanju, a najkasnije za 60 minuta.",
    "**Potpunost porudžbine:** stižu svi naručeni artikli, u naručenoj količini.",
    "**Poštovanje posebnih zahteva:** restoran ispunjava napomenu i to mi potvrđuje pre ili tokom pripreme.",
    "**Temperatura i stanje hrane:** topla jela stižu topla, a pakovanje je zatvoreno i neoštećeno.",
    "**Tačnost informacija u aplikaciji:** cene, naknade i procena vremena odgovaraju stvarnosti, a promena procene je objašnjena.",
    "**Praćenje porudžbine:** status i položaj dostavljača vidljivi su od naručivanja do isporuke.",
    "**Plaćanje:** postoje bar dva načina plaćanja, a naplaćuje se tačno prikazani iznos.",
    "**Dostavljač:** javlja se telefonom kada stigne, ljubazan je i predaje porudžbinu na vratima stana.",
    "**Rešavanje reklamacije:** podrška odgovara u četu za najviše 15 minuta, a problem rešava istog dana. Rok za odgovor iz uslova korišćenja je osam dana, ali kod hrane, koja se brzo kvari, rešenje mi je potrebno dok je porudžbina još sveža.",
  ], numbered: true },

  { h1: "FAZA 3 – Analiza prikupljenih podataka" },
  { p: "U ovoj fazi više ne istražujem nove stvari, već kao menadžer kvaliteta analiziram ono što sam prikupio u prve dve faze." },
  { h2: "3a) Komparacija i analiza podataka iz faze 1 i faze 2 mini projekta" },
  { p: "Poredeći ono što sam očekivao u prvoj fazi sa onim što se desilo tokom porudžbine, uočio sam da se informacije koje Wolt objavljuje poklapaju sa stvarnošću, a da su odstupanja nastala uglavnom u delu usluge koji obavlja restoran i u obaveštavanju korisnika." },
  { p: "Pozitivno je to što su sve informacije iz tačke 1b bile tačne: cene, naknada za dostavu, načini plaćanja i uslovi Wolt+ odgovarali su onome što sam video tokom porudžbine. Praćenje porudžbine i komunikacija sa dostavljačem funkcionisali su bez greške." },
  { p: "Odstupanja su sledeća:" },
  { list: [
    "**vreme:** očekivao sam 30–45 minuta, aplikacija je pri naručivanju prikazala dostavu oko 20.12, a porudžbina je stigla u 20.21, bez obaveštenja zašto kasni;",
    "**potpunost:** zahtevao sam tačno ono što sam naručio, a sok je nedostajao;",
    "**temperatura:** očekivao sam toplu hranu, a pomfrit je bio mlak;",
    "**specifična potreba:** napomena je ispunjena, ali bez potvrde, a sastav sosova ostao je nepoznat.",
  ] },
  { p: "Ove rezultate uporedio sam i sa svojim ranijim porudžbinama preko Wolta. Kašnjenje od nekoliko minuta doživeo sam i ranije, ali mi je artikal iz porudžbine nedostajao prvi put, pa sam prvi put i koristio korisničku podršku. Ovo je rezultat jedne porudžbine i ne mogu da tvrdim da se isto dešava svaki put, ali porudžbina jasno pokazuje gde su slabe tačke usluge." },

  { h2: "3b) Analiza ostvarenosti karakteristika kvaliteta proizvoda ili usluge" },
  { p: "Ova tačka nadovezuje se na tačku 2g. Svaku od devet karakteristika ocenio sam prema kriterijumu koji sam tamo postavio (Tabela 2)." },
  { tab: {
    naslov: "Tabela 2. Ostvarenost karakteristika kvaliteta u mojoj porudžbini",
    sirine: [27, 51, 22],
    zaglavlje: ["Karakteristika", "Šta se desilo", "Ocena"],
    redovi: [
      ["1. Brzina dostave", "49 minuta: devet minuta posle prve procene i četiri minuta posle gornje granice od 45 minuta, ali ispod 60 minuta", "delimično ostvareno"],
      ["2. Potpunost porudžbine", "nedostajao je sok od 220 dinara", "nije ostvareno"],
      ["3. Poštovanje posebnih zahteva", "burger bez sira i sosa, ali bez potvrde restorana", "delimično ostvareno"],
      ["4. Temperatura i stanje hrane", "burger topao, pomfrit mlak; pakovanje zatvoreno nalepnicom", "delimično ostvareno"],
      ["5. Tačnost informacija", "cene i naknada tačne; procena pomerena bez objašnjenja", "delimično ostvareno"],
      ["6. Praćenje porudžbine", "status i dostavljač vidljivi do isporuke", "ostvareno"],
      ["7. Plaćanje", "kartica ili gotovina; naplaćeno tačno 1.510 dinara", "ostvareno"],
      ["8. Dostavljač", "pozvao me je, bio ljubazan i predao porudžbinu na vratima", "ostvareno"],
      ["9. Rešavanje reklamacije", "operater se javio za 7 minuta, povraćaj je stigao 12 minuta posle prijave", "ostvareno"],
    ],
  } },
  { p: "Od devet karakteristika četiri su ostvarene, četiri delimično, a jedna nije ostvarena. Dobro su ostvarene karakteristike koje zavise od aplikacije i podrške: praćenje, plaćanje, komunikacija sa dostavljačem i rešavanje reklamacije. Slabije su one koje zavise od restorana i od tačnosti procene: potpunost, temperatura hrane, poštovanje posebnih zahteva i vreme dostave. Reklamacija je rešena brzo, ali način na koji mi je novac vraćen analiziram posebno u tački 3v." },
  { p: "Iz ugla menadžmenta kvaliteta, za korisnika je Wolt odgovoran za celu uslugu, iako deo usluge obavljaju restorani i dostavljači kao njegovi partneri. I Zakon o zaštiti potrošača predviđa da trgovac odgovara i za usluge koje su izvršila lica koja postupaju po njegovom nalogu (član 103). Zato Wolt mora da upravlja i kvalitetom rada partnera, a ne samo kvalitetom aplikacije." },

  { h2: "3v) Analiza usaglašenosti sa zahtevima i reakcije organizacije na eventualnu reklamaciju" },
  { p: "Usluga u mojoj porudžbini nije bila u potpunosti usaglašena sa zahtevima. Od šest zahteva iz tačke 1a pet je ispunjeno, a zahtev da dobijem tačno ono što sam naručio nije, jer je nedostajao sok. To je neusaglašenost, jer usluga nije odgovarala onome što sam naručio i platio, a prema Zakonu o zaštiti potrošača usluga mora biti saobrazna ugovorenoj (član 101)." },
  { p: "Zbog soka koji je nedostajao podneo sam reklamaciju. U 20.26 otvorio sam čet u aplikaciji, gde me je automatski asistent prvo pitao koji artikal nedostaje. Izabrao sam sok i dodao kratak opis. U 20.33 javio se operater i izvinio se. Već u 20.38 iznos od 220 dinara automatski mi je vraćen kao Wolt kredit, a pored iznosa pisalo je do kada kredit važi. Niko me nije pitao na koji način želim da mi se novac vrati. Ceo postupak trajao je 12 minuta." },
  { p: "Reakcija organizacije bila je brza i ljubazna. Odgovor je stigao za sedam minuta, mnogo pre roka od osam dana iz uslova korišćenja, pa je ispunjen moj kriterijum iz tačke 2g. Ipak, uočio sam tri nedostatka:" },
  { list: [
    "novac mi je automatski vraćen kao Wolt kredit, bez pitanja da li želim da mi se vrati na bankovni račun, odnosno na karticu kojom sam platio; prema uslovima korišćenja krediti se ne mogu zameniti za novac, a njihov rok važenja određuje kompanija (Wolt, 2025, tačke 5.4 i 6), pa novac mogu da iskoristim samo za novu porudžbinu preko Wolta;",
    "niko mi nije objasnio zašto je sok izostao, niti da li je restoran obavešten, pa ne znam da li je uzrok otklonjen;",
    "sok nisam dobio, pa je obrok ipak ostao nepotpun.",
  ] },
  { p: "Zaključujem da je Wolt problem otklonio prema meni kao korisniku, ali iz ove porudžbine ne mogu da vidim da li je otklonjen i uzrok problema. Upravo to je razlika između brzog rešavanja pojedinačne reklamacije i stvarnog upravljanja kvalitetom." },

  { h1: "FAZA 4 – Predlog rešenja neusaglašenosti ili predlog za unapređenje kvaliteta proizvoda ili usluge" },
  { p: "Na osnovu analize iz treće faze, kao menadžer kvaliteta predlažem mere koje se direktno odnose na probleme uočene u mojoj porudžbini. Za svaki problem prvo sam utvrdio mogući uzrok, a zatim predložio rešenje (Tabela 3)." },
  { tab: {
    naslov: "Tabela 3. Uočeni problemi, mogući uzroci i predlozi za unapređenje",
    sirine: [22, 33, 45],
    zaglavlje: ["Problem", "Mogući uzrok", "Predlog"],
    redovi: [
      ["Nedostajao je sok", "piće se uzima iz frižidera i pakuje odvojeno od hrane, a broj artikala niko ne proverava pre predaje", "kontrolna lista u aplikaciji restorana, na kojoj se pre predaje označava svaki artikal; dostavljač pri preuzimanju potvrđuje broj kesa i pića"],
      ["Nema potvrde napomene", "napomena je slobodan tekst koji restoran ne mora da potvrdi", "restoran u aplikaciji označava da je napomenu pročitao i da li može da je ispuni; ako ne može, korisnik bira izmenu ili otkazivanje bez troška"],
      ["Nepoznat sastav sosova", "za jela iz restorana oznake alergena nisu obavezne", "obavezne oznake glavnih alergena (mleko, gluten, jaja, orašasti plodovi) uz jela, sosove i priloge i filter „bez laktoze“"],
      ["Kašnjenje bez obaveštenja", "procena je jedan broj koji se menja bez objašnjenja", "prikaz vremena kao raspona i obaveštenje sa razlogom kada procena poraste za više od pet minuta"],
      ["Mlak pomfrit", "zatvorena kutija zadržava paru, pa pržena hrana omekša i ohladi se", "standard pakovanja za partnere: kutije sa otvorima za prženu hranu i termo-torbe za dostavljače"],
      ["Povraćaj automatski u kreditima", "kredit je najbrže i najjednostavnije rešenje za kompaniju", "pitanje korisniku da li želi povraćaj na bankovni račun (karticu) ili u kreditima; obaveštenje nekoliko dana pre isteka kredita"],
    ],
  } },
  { p: "**Korektivne mere.** Korektivne mere odnose se na problem koji se već dogodio, u mom slučaju na sok koji nije isporučen. Povraćaj novca je samo prvi korak. Wolt bi trebalo da reklamaciju zabeleži uz porudžbinu i restoran, da obavesti restoran i od njega zatraži objašnjenje, da utvrdi uzrok, na primer da li je piće zaboravljeno pri pakovanju, i da korisniku javi šta je urađeno. Ako se isti problem kod restorana ponovi više puta u kratkom roku, potrebno je proveriti njegov postupak pakovanja i, po potrebi, organizovati obuku zaposlenih." },
  { p: "**Preventivne mere.** Preventivne mere treba da spreče da se isti ili sličan problem ponovi, kod mene ili kod drugih korisnika. To su kontrolna lista pri pakovanju i preuzimanju, potvrda posebnih zahteva, obavezne oznake alergena i standard pakovanja iz Tabele 3." },
  { p: "Da bi znao da li ove mere zaista deluju, Wolt treba redovno da meri tri stvari:" },
  { list: [
    "koliko porudžbina stigne u vreme koje je aplikacija prikazala pri naručivanju;",
    "koliko porudžbina iz svakog restorana stigne nepotpuno;",
    "koliko vremena prođe od prijave reklamacije do njenog rešenja.",
  ] },
  { p: "Pored toga, posle svake porudžbine aplikacija bi mogla da ponudi kratku anketu od dva ili tri pitanja: da li je stiglo sve što sam naručio, da li je hrana bila topla i da li je napomena ispoštovana. Tako bi Wolt saznao i za probleme koje korisnici ne prijave podršci." },
  { p: "Predložene mere treba uvoditi postupno, po krugu stalnog poboljšavanja: planirati meru, isprobati je kod manjeg broja restorana, proveriti rezultate pomoću ovih merenja i ankete i, ako se pokaže uspešnom, primeniti je kod svih partnera." },

  { h1: "Zaključak" },
  { p: "Moja porudžbina pokazala je da Wolt dobro ispunjava veći deo usluge koji sam kontroliše: aplikacija je pregledna, informacije su tačne, praćenje i plaćanje rade bez greške, a podrška je na reklamaciju odgovorila za sedam minuta. Slabosti su u delu usluge koji zavisi od restorana i u obaveštavanju korisnika: nedostajao je jedan artikal, pomfrit je stigao mlak, porudžbina je kasnila bez objašnjenja, a moja specifična potreba ispunjena je bez ikakve potvrde. Slabost same Wolt aplikacije je i to što mi je iznos od 220 dinara za sok automatski vraćen kao Wolt kredit, bez pitanja da li želim da mi se novac vrati na bankovni račun. Tako je novac ostao kod Wolta, a ja mogu da ga iskoristim samo za novu porudžbinu, i to pre nego što kredit istekne. Predložene mere usmerene su upravo na te tačke, kako bi kvalitet usluge zavisio od sistema, a ne od pažnje pojedinačnog restorana." },
];

const izvori = [
  "Antić, Z. (2022), *Menadžment kvaliteta*, Beogradska akademija poslovnih i umetničkih strukovnih studija, Beograd.",
  "ISO (2015), *ISO 9000:2015 Quality management systems – Fundamentals and vocabulary*, International Organization for Standardization, Geneva.",
  "Wolt (2025), *User Terms of Service – Serbia* (ažurirano 30.06.2025), https://explore.wolt.com/en/srb/terms (18.11.2026).",
  "Wolt (2026), Wolt+ – Serbia, https://explore.wolt.com/en/srb/wolt-plus (18.11.2026).",
  "Zakon o zaštiti potrošača, „Službeni glasnik RS“, br. 35/2026.",
];

module.exports = { meta, telo, izvori };
