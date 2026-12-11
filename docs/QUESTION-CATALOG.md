# Katalog pytań

Żywy rejestr wszystkich pytań w bazie **Cosmic Scale**. Służy ludziom i agentom AI do szybkiego przeglądu pokrytych tematów, unikania duplikatów oraz przydzielania kolejnych identyfikatorów (`D21+`, `S16+`, `C41+`, `W26+`).

## Zasady rozbudowy dla agentów AI

1. **Diagnostyka przed wyszukiwaniem**:
   - Uruchom `pnpm questions:status`, aby sprawdzić aktualną liczebność bazy, kolejne wolne ID, najmniej liczne kategorie oraz najmniejsze pule `(difficulty, kind)`.
   - Przed opracowaniem nowego tematu uruchom `pnpm questions:search "<słowo kluczowe>"` i przejrzyj poniższe tabele, aby nie dublować istniejących pytań ani bardzo zbliżonych wariantów.
2. **Źródła i rzetelność naukowa**:
   - Korzystaj z wiarygodnych źródeł pierwotnych i instytucjonalnych (NASA Science, JPL Solar System Dynamics, ESA, ESO, NIST, LIGO, Event Horizon Telescope).
   - Wszystkie wartości wewnętrzne zapisuj ściśle w jednostkach bazowych silnika: odległości w **`km`**, prędkości w **`km/s`**.
   - Dla wartości zmiennych w czasie (np. odległość sond kosmicznych) wskaż rok odniesienia w `prompt` oraz `explanation`.
   - `explanation`: dokładnie **2–3 zdania** po polsku. Dla `what-if` dodatkowo `theory`: **3–5 zdań** po polsku, bez żargonu, z czytelnym porównaniem skali.
3. **Gdzie dodawać pytania w kodzie**:
   - Nowe pakiety pytań dodawaj jako osobne moduły w `src/app/core/data/questions/batches/batch-NNN-<temat>.data.ts` i rejestruj je w `src/app/core/data/questions/batches/index.ts` (albo dopisuj bezpośrednio do `distance.data.ts`, `speed.data.ts`, `choice.data.ts`, `what-if.data.ts` przy pojedynczych uzupełnieniach jednego typu).
   - Każde nowo dodane pytanie **musi** w tym samym commicie zostać dopisane do odpowiedniej tabeli poniżej wraz z poziomem trudności `1–4` w kolumnie `Poz.` (`pnpm questions:check` weryfikuje pełną zgodność ID między kodem a katalogiem oraz zakaz `difficulty: 1` dla `distance` i `speed`).

## Skala trudności (`DifficultyLevel`: `1–4`)

Czterostopniowa skala trudności służy autorom pytań do dopasowania słownictwa, złożoności zjawisk i trybów interakcji (w interfejsie gry prezentowane są nazwa poziomu, awatar, etykieta trudności i krótki opis zasad sesji, **bez** opisów grup docelowych):

- **`1` — `Kadet`** *(łatwe — dla dzieci)*:
  - **Dozwolone tryby**: wyłącznie `choice` i `what-if`. Pytania `distance` oraz `speed` z `difficulty: 1` są **zabronione** w `validateQuestion()` i `auditQuestionBank()` (w sesji limit `speed` + `distance` wynosi `0`, dzięki czemu żadne pytanie nie jest martwe).
  - **Styl**: przystępny, obrazowy język bez żargonu astrofizycznego, rozpoznawalne obiekty i intuicyjne eksperymenty myślowe.
- **`2` — `Odkrywca`** *(domyślny · średnie — łatwe dla dorosłych)*:
  - **Sesja**: max `1` pytanie liczbowe (`distance` lub `speed`), przewaga `choice` i `what-if`.
  - **Styl**: wiedza popularnonaukowa, intuicyjne skale Układu Słonecznego, orbity wokół Ziemi, najbliższe gwiazdy i klasyczne zjawiska kosmiczne.
- **`3` — `Ekspert`** *(trudne — dla osób interesujących się fizyką i astronomią)*:
  - **Sesja**: max `2` pytania liczbowe (`distance` + `speed`), min. `3` pytania `choice` + `what-if` (w tym min. `1` `what-if`).
  - **Styl**: dalsze rejony Układu Słonecznego, sondy kosmiczne, skala Galaktyki, ewolucja gwiazd, kosmologia obserwacyjna, soczewkowanie i fale grawitacyjne.
- **`4` — `Astrofizyk`** *(hardcore — trudne pytania naukowe dla naukowców i zaawansowanych pasjonatów)*:
  - **Sesja**: max `2` pytania liczbowe (`distance` + `speed`), min. `3` pytania `choice` + `what-if` (w tym min. `1` `what-if`).
  - **Styl**: zagadnienia relatywistyczne, jądrowe i astrofizyczne (np. dylatacja czasu przy horyzoncie zdarzeń, promieniowanie Hawkinga, supernowe Ia i masa krytyczna, kilonowe, transport promieniowania we wnętrzu gwiazd, skale pozagalaktyczne).

> **Docelowy rozkład bazy**: większość pytań w całej bazie i na każdym poziomie stanowią `choice` i `what-if`; pod względem liczebności najwięcej pytań przypada na poziomy `1` (`Kadet`) i `2` (`Odkrywca`), mniej na `3` (`Ekspert`), a najmniej na `4` (`Astrofizyk`).

## Referencja kategorii i presetów silnika

- **Kategorie (`Category`)**:
  - 🪐 `solar-system` — Układ Słoneczny
  - ⭐ `stars` — Gwiazdy
  - 🌌 `galaxies-cosmology` — Galaktyki i kosmologia
  - 🕳️ `black-holes` — Czarne dziury
  - 🚀 `exploration` — Eksploracja kosmosu
  - 🌍 `earth-moon` — Ziemia i Księżyc
- **Presety `speed` (`SpeedPresetId`)**:
  - `rotating-body` — wymaga `subject.radiusKm > 0`; opcjonalnie `latitudeDeg` (domyślnie markery `0°` i `52°`).
  - `orbiting-body` — opcjonalnie `orbitRadiusKm` (`> 0`) oraz `centralBody` (`BodyRef`, np. Słońce, Jowisz, Sgr A*).
  - `linear-flyby` — ruch liniowy z torem porównawczym.
- **Presety `what-if` (`ScenarioPresetId` i obsługiwane `params.variant`)**:
  - `binary-merger`: `bh-bh` (domyślny), `ns-ns`
  - `tidal-disruption`: `star` (domyślny: gwiazda + czarna dziura), `moon-ring` (księżyc → pierścień wokół planety), `comet-planet` (kometa rozrywana przez Jowisza)
  - `stellar-collapse`: `core-collapse` (domyślny), `type-ia`, `planetary-nebula`, `ignition`; dla `ignition` opcjonalnie `body: 'jupiter'` (zamiast obłoku gazu startuje beżowy Jowisz)
  - `orbit-change`: `central-disappearance` (domyślny), `spiral-infall`, `tidal-shift`; opcjonalnie `system`: `sun-earth` (domyślny dla `central-disappearance`), `earth-moon` (domyślny dla `tidal-shift`), `earth-satellite` (domyślny dla `spiral-infall`), `mars-phobos`, `compact-binary`
  - `impact`: brak wariantów; opcjonalnie `target`: `earth` (domyślny), `moon`, `asteroid` oraz `projectile`: `rock` (domyślny), `probe`
  - `flyby`: `gravity-assist` (domyślny), `comet`, `ring-crossing`; opcjonalnie `primary`: `sun`, `mercury`, `venus`, `earth`, `mars`, `jupiter` (domyślny dla `gravity-assist`), `saturn` (domyślny dla `ring-crossing`), `uranus`, `neptune` oraz `traveler`: `probe` (domyślny), `rock`
  - `galaxy-merger`: brak wariantów
  - `lensing`: brak wariantów; opcjonalnie `lens: 'black-hole'` (samotna ciemna soczewka zamiast gromady galaktyk)
  - `expansion`: brak wariantów
  - `particle-burst`: `water-vacuum` (domyślny), `cme-aurora`, `pulsar`; dla `pulsar` opcjonalnie `source: 'black-hole'` (wirująca czarna dziura z dyskiem i dżetami wzdłuż osi)
  - `event-horizon`: brak wariantów
  - `drop-test`: brak wariantów
  - `rotation-stop`: brak wariantów

---

## Katalog tematów

### `distance`
| ID | Temat | Kat. | Poz. |
|---|---|---|---|
| D01 | Ziemia – Księżyc *(istniejąca Runda 1)* | 🌍 | 2 |
| D02 | Ziemia – Słońce | 🪐 | 2 |
| D03 | Ziemia – Mars (średnio) | 🪐 | 2 |
| D04 | Ziemia – Wenus (największe zbliżenie) | 🪐 | 2 |
| D05 | Słońce – Jowisz | 🪐 | 2 |
| D06 | Słońce – Neptun | 🪐 | 3 |
| D07 | Słońce – Pluton (średnio) | 🪐 | 3 |
| D08 | Słońce – wewnętrzna krawędź Pasa Kuipera | 🪐 | 3 |
| D09 | Wysokość orbity ISS | 🚀 | 2 |
| D10 | Wysokość orbity geostacjonarnej | 🚀 | 2 |
| D11 | Ziemia – Teleskop Jamesa Webba (L2) | 🚀 | 3 |
| D12 | Ziemia – Voyager 1 (stan na 2026) | 🚀 | 3 |
| D13 | Słońce – heliopauza | 🪐 | 3 |
| D14 | Słońce – Proxima Centauri | ⭐ | 2 |
| D15 | Słońce – Syriusz | ⭐ | 3 |
| D16 | Ziemia – Betelgeza | ⭐ | 3 |
| D17 | Słońce – centrum Drogi Mlecznej | 🌌 | 3 |
| D18 | Średnica dysku Drogi Mlecznej | 🌌 | 3 |
| D19 | Droga Mleczna – Andromeda | 🌌 | 3 |
| D20 | Ziemia – M87* (pierwsze zdjęcie czarnej dziury) | 🕳️ | 4 |
| D21 | Słońce – Saturn (średnio) | 🪐 | 2 |
| D22 | Ziemia – GW150914 (pierwsza wykryta fala grawitacyjna) | 🕳️ | 4 |
| D23 | Ziemia – Gromada w Warkoczu Bereniki (Coma / Abell 1656) | 🌌 | 4 |
| D24 | Wysokość orbity satelitów GPS (~20 200 km) | 🚀 | 2 |
| D25 | Wysokość linii Kármána — umowna granica kosmosu (100 km) | 🌍 | 2 |
| D26 | Parker Solar Probe – powierzchnia Słońca w rekordowym zbliżeniu (24.12.2024, ~6,1 mln km) | 🚀 | 2 |

### `speed`
| ID | Temat | Preset | Kat. | Poz. |
|---|---|---|---|---|
| S01 | Obrót Ziemi na równiku | `rotating-body` | 🌍 | 2 |
| S02 | Obrót Ziemi na szerokości Polski (52°N) | `rotating-body` | 🌍 | 3 |
| S03 | Obrót Jowisza na równiku | `rotating-body` | 🪐 | 3 |
| S04 | Obrót Wenus na równiku (bardzo wolno!) | `rotating-body` | 🪐 | 3 |
| S05 | Ziemia wokół Słońca | `orbiting-body` | 🪐 | 2 |
| S06 | Księżyc wokół Ziemi | `orbiting-body` | 🌍 | 2 |
| S07 | ISS wokół Ziemi | `orbiting-body` | 🚀 | 2 |
| S08 | Słońce wokół centrum Galaktyki | `orbiting-body` | 🌌 | 3 |
| S09 | Kometa Halleya w peryhelium | `linear-flyby` | 🪐 | 3 |
| S10 | Meteor Perseidów wpadający w atmosferę | `linear-flyby` | 🌍 | 3 |
| S11 | Prędkość ucieczki z Ziemi | `linear-flyby` | 🚀 | 2 |
| S12 | Voyager 1 względem Słońca | `linear-flyby` | 🚀 | 3 |
| S13 | Parker Solar Probe w peryhelium | `linear-flyby` | 🚀 | 3 |
| S14 | Światło (impuls Ziemia → Księżyc) | `linear-flyby` | 🌍 | 2 |
| S15 | Andromeda zbliżająca się do Drogi Mlecznej | `linear-flyby` | 🌌 | 4 |
| S16 | Merkury wokół Słońca (najszybsza planeta) | `orbiting-body` | 🪐 | 2 |
| S17 | Gwiazda S2 w perycentrum wokół Sagittariusa A* | `orbiting-body` | 🕳️ | 4 |
| S18 | Prędkość ucieczki z poziomu fotosfery Słońca | `linear-flyby` | ⭐ | 4 |
| S19 | Satelita geostacjonarny na orbicie (~3,07 km/s) | `orbiting-body` | 🚀 | 2 |
| S20 | Obrót Księżyca na równiku (~16,7 km/h — tempo rowerzysty) | `rotating-body` | 🌍 | 2 |
| S21 | Obrót Słońca na równiku (~2 km/s, rotacja różnicowa) | `rotating-body` | ⭐ | 2 |

### `choice` A/B/C/D
| ID | Pytanie | Kat. | Poz. |
|---|---|---|---|
| C01 | Która planeta jest najgorętsza? | 🪐 | 1 |
| C02 | Ile Ziem zmieściłoby się w Słońcu? | 🪐 | 2 |
| C03 | Gdzie jest najwyższa góra Układu Słonecznego? | 🪐 | 1 |
| C04 | Która planeta ma najkrótszą dobę? | 🪐 | 1 |
| C05 | Na której planecie obrót wokół osi trwa dłużej niż rok? | 🪐 | 1 |
| C06 | Z czego głównie składają się pierścienie Saturna? | 🪐 | 1 |
| C07 | Ile leci światło ze Słońca do Ziemi? | 🪐 | 1 |
| C08 | Która planeta „toczy się” na boku? | 🪐 | 1 |
| C09 | Największy księżyc Układu Słonecznego? | 🪐 | 2 |
| C10 | Na którym księżycu są jeziora ciekłego metanu? | 🪐 | 2 |
| C11 | Ile lat ma Układ Słoneczny? | 🪐 | 2 |
| C12 | Dlaczego Pluton nie jest już planetą? | 🪐 | 2 |
| C13 | Jaki kolor mają najgorętsze gwiazdy? | ⭐ | 1 |
| C14 | Co zasila Słońce? | ⭐ | 1 |
| C15 | Najbliższa gwiazda po Słońcu? | ⭐ | 1 |
| C16 | Czym ostatecznie stanie się Słońce? | ⭐ | 2 |
| C17 | Ile ważyłaby kostka cukru materii gwiazdy neutronowej? | ⭐ | 4 |
| C18 | Najczęstszy typ gwiazd w Galaktyce? | ⭐ | 3 |
| C19 | Ile trwa droga fotonu z jądra Słońca na powierzchnię? | ⭐ | 4 |
| C20 | Ile lat ma Wszechświat? | 🌌 | 3 |
| C21 | Ile gwiazd ma Droga Mleczna? | 🌌 | 2 |
| C22 | Jakim typem galaktyki jest Droga Mleczna? | 🌌 | 2 |
| C23 | Jaki procent Wszechświata to zwykła materia? | 🌌 | 3 |
| C24 | Czym jest mikrofalowe promieniowanie tła? | 🌌 | 3 |
| C25 | Co robi ciemna energia? | 🌌 | 3 |
| C26 | Ile trwa jeden obieg Słońca wokół centrum Galaktyki? | 🌌 | 3 |
| C27 | Czym jest horyzont zdarzeń? | 🕳️ | 2 |
| C28 | Co oznacza „spaghettyfikacja”? | 🕳️ | 2 |
| C29 | Kiedy opublikowano pierwsze zdjęcie cienia czarnej dziury? | 🕳️ | 2 |
| C30 | Jak nazywa się czarna dziura w centrum Drogi Mlecznej? | 🕳️ | 3 |
| C31 | Czy czarne dziury mogą „wyparować”? | 🕳️ | 3 |
| C32 | Kto pierwszy poleciał w kosmos? | 🚀 | 1 |
| C33 | Ilu ludzi chodziło po Księżycu? | 🚀 | 2 |
| C34 | Jak nazywał się pierwszy sztuczny satelita? | 🚀 | 1 |
| C35 | Który obiekt zbudowany przez człowieka jest najdalej od Ziemi? | 🚀 | 2 |
| C36 | Kto w „O obrotach sfer niebieskich” opisał ruch planet wokół Słońca (Kopernik)? | 🪐 | 1 |
| C37 | Ile wschodów Słońca na dobę widzą astronauci na ISS? | 🚀 | 1 |
| C38 | Ile sekund człowiek zachowa przytomność w próżni bez skafandra? | 🚀 | 3 |
| C39 | Dlaczego widzimy zawsze tę samą stronę Księżyca? | 🌍 | 2 |
| C40 | Co powoduje pory roku na Ziemi? | 🌍 | 1 |
| C41 | Skąd bierze się rdzawoczerwony kolor powierzchni Marsa? | 🪐 | 1 |
| C42 | Czym jest Wielka Czerwona Plama na Jowiszu? | 🪐 | 1 |
| C43 | Która planeta jest średnio lżejsza od wody (Saturn)? | 🪐 | 1 |
| C44 | Która planeta krąży najdalej od Słońca (Neptun)? | 🪐 | 1 |
| C45 | Między którymi planetami leży główny pas planetoid? | 🪐 | 1 |
| C46 | Dlaczego odciski butów na Księżycu przetrwają miliony lat? | 🌍 | 1 |
| C47 | Co dzieje się w kosmosie podczas zaćmienia Słońca? | 🌍 | 1 |
| C48 | Czym naprawdę jest „spadająca gwiazda” (meteor)? | 🌍 | 1 |
| C49 | Jaką część powierzchni Ziemi pokrywają oceany (~71%)? | 🌍 | 1 |
| C50 | Kto jako pierwszy człowiek postawił stopę na Księżycu? | 🚀 | 1 |
| C51 | Dlaczego astronauci w próżni rozmawiają przez radio (brak dźwięku)? | 🚀 | 1 |
| C52 | Po której planecie poza Ziemią jeździły łaziki (Mars)? | 🚀 | 1 |
| C53 | Która gwiazda wskazuje północ na nocnym niebie (Gwiazda Polarna)? | ⭐ | 1 |
| C54 | Czym są ciemne plamy słoneczne na tarczy Słońca? | ⭐ | 1 |
| C55 | Jak nazywa się nasza galaktyka (Droga Mleczna)? | 🌌 | 1 |
| C56 | Czym w kosmosie jest galaktyka? | 🌌 | 1 |
| C57 | Dlaczego sama czarna dziura jest ciemna i nie świeci? | 🕳️ | 1 |
| C58 | Co stałoby się z orbitą Ziemi, gdyby Słońce zastąpić czarną dziurą tej samej masy? | 🕳️ | 1 |
| C59 | Pod lodem którego księżyca Jowisza kryje się globalny słony ocean (Europa)? | 🪐 | 2 |
| C60 | Jak powstał ziemski Księżyc ~4,5 mld lat temu (wielkie zderzenie)? | 🌍 | 2 |
| C61 | Skąd miedzianoczerwona barwa podczas całkowitego zaćmienia Księżyca? | 🌍 | 2 |
| C62 | W jakim zakresie obserwuje głównie Kosmiczny Teleskop Jamesa Webba (podczerwień)? | 🚀 | 2 |
| C63 | Jak nazywał się pierwszy wiropłat latający na Marsie (Ingenuity)? | 🚀 | 2 |
| C64 | Dlaczego na pokładzie ISS panuje stan nieważkości mimo ~90% grawitacji Ziemi? | 🚀 | 2 |
| C65 | Jaka jest temperatura widocznej powierzchni (fotosfery) Słońca (~5 500°C)? | ⭐ | 2 |
| C66 | Czym dokładnie jest rok świetlny (~9,46 bln km)? | ⭐ | 2 |
| C67 | Co w ruchu gwiazd na obrzeżach galaktyk spiralnych zdradziło istnienie ciemnej materii? | 🌌 | 2 |
| C68 | Skąd pochodzi blask i promieniowanie rentgenowskie z otoczenia czarnych dziur (dysk akrecyjny)? | 🕳️ | 2 |
| C69 | Dzięki czemu odkryto większość znanych czarnych dziur gwiazdowych w Drodze Mlecznej (układy podwójne)? | 🕳️ | 2 |
| C70 | Ile mas Słońca liczy supermasywna czarna dziura Sagittarius A* (~4 mln M☉)? | 🕳️ | 3 |
| C71 | Czym w rzeczywistości są kwazary (aktywne jądra galaktyk z czarną dziurą)? | 🕳️ | 3 |
| C72 | Jaka właściwość cefeid czyni je „świecami standardowymi” kosmologii? | ⭐ | 3 |
| C73 | Jakie źródło energii utrzymuje setki czynnych wulkanów na Io (tarcie pływowe)? | 🪐 | 3 |
| C74 | Czym różnią się stabilne punkty Lagrange’a L4/L5 od niestabilnych L1–L3? | 🚀 | 3 |
| C75 | Jaki mechanizm powstrzymuje kolaps białego karła do granicy Chandrasekhara (~1,4 M☉)? | ⭐ | 4 |
| C76 | Ile wynosi promień Schwarzschilda czarnej dziury o masie Słońca (~3 km)? | 🕳️ | 4 |
| C77 | Dlaczego powstanie jądra żelaznego kończy syntezę w masywnej gwieździe i wywołuje kolaps? | ⭐ | 4 |
| C78 | W jakiej postaci ucieka ~99% energii kolapsu jądra do gwiazdy neutronowej (neutrina)? | ⭐ | 4 |
| C79 | Ile czasu po Wielkim Wybuchu nastąpiła epoka rekombinacji i uwolnienie CMB (~380 tys. lat)? | 🌌 | 4 |
| C80 | Jaki kształt ma wielka jasna lodowa kraina na Plutonie (serce)? | 🪐 | 1 |
| C81 | Jaki kolor ma niebo wokół zachodzącego Słońca na Marsie (niebieskawy)? | 🪐 | 1 |
| C82 | Na której planecie wieją najsilniejsze wiatry, ponad 2000 km/h (Neptun)? | 🪐 | 1 |
| C83 | Co kryje się w wiecznie zacienionych kraterach przy biegunach Merkurego (lód wodny)? | 🪐 | 1 |
| C84 | Jaką część masy Układu Słonecznego stanowi Słońce (~99,8%)? | ⭐ | 1 |
| C85 | Dokąd sięgałaby Betelgeza postawiona w miejscu Słońca (poza orbitę Jowisza)? | ⭐ | 1 |
| C86 | Kiedy wyruszyło światło Galaktyki Andromedy widziane gołym okiem (~2,5 mln lat temu)? | 🌌 | 1 |
| C87 | Jak duży skrawek nieba obejmuje pierwsze głębokie pole Webba (ziarnko piasku na wyciągnięcie ręki)? | 🌌 | 1 |
| C88 | Dlaczego Droga Mleczna wygląda na niebie jak pas światła (widok dysku od środka)? | 🌌 | 1 |
| C89 | Jak duża byłaby czarna dziura o masie Ziemi (szklana kulka, promień ~9 mm)? | 🕳️ | 1 |
| C90 | Czy Sagittarius A* może wciągnąć Ziemię (nie — ~27 000 lat świetlnych)? | 🕳️ | 1 |
| C91 | Co dzieje się ze wzrostem astronautów w nieważkości (rosną o ~3%)? | 🚀 | 1 |
| C92 | Skąd załoga ISS bierze wodę do picia (recykling oddechu, potu i moczu — 98%)? | 🚀 | 1 |
| C93 | Co nagrano na złotej płycie sond Voyager (dźwięki Ziemi, muzyka, powitania w 55 językach)? | 🚀 | 1 |
| C94 | Czy na „ciemnej stronie” Księżyca panuje wieczna ciemność (nie — ma dzień podczas nowiu)? | 🌍 | 1 |
| C95 | Jak zmienia się temperatura przy równiku Księżyca (od ~120°C do ~-130°C)? | 🌍 | 1 |
| C96 | Ile wynosi łączna masa wszystkich planetoid (mniej niż masa Księżyca)? | 🪐 | 2 |
| C97 | Która planeta ma najwięcej potwierdzonych księżyców (Saturn — 293, stan VIII 2026)? | 🪐 | 2 |
| C98 | W którym miesiącu Ziemia jest najbliżej Słońca (styczeń — peryhelium)? | 🌍 | 2 |
| C99 | Który szczyt jest najdalej od środka Ziemi (Chimborazo)? | 🌍 | 2 |
| C100 | Jak chodzą zegary atomowe na satelitach GPS (spieszą się ~38 µs/dobę — poprawka relatywistyczna)? | 🚀 | 2 |
| C101 | Jaki kamień milowy osiągnął Voyager 1 18.11.2026 (jeden dzień świetlny od Ziemi)? | 🚀 | 2 |
| C102 | Co wywołało „Wielkie Przygaśnięcie” Betelgezy 2019–2020 (obłok pyłu z wyrzuconej materii)? | ⭐ | 2 |
| C103 | Jakiemu dźwiękowi odpowiadają fale wokół czarnej dziury w Perseuszu (b, 57 oktaw poniżej C)? | 🕳️ | 2 |
| C104 | Jak duża jest na niebie Galaktyka Andromedy (~6 średnic tarczy Księżyca)? | 🌌 | 2 |
| C105 | Jak długo trwały kosmiczne „wieki ciemne” przed pierwszymi gwiazdami (~200 mln lat)? | 🌌 | 2 |
| C106 | Jak daleko jest najbliższa znana czarna dziura Gaia BH1 (~1 600 lat świetlnych)? | 🕳️ | 2 |

### `what-if` „Co się stanie?”
| ID | Sytuacja (cz. 1 animacji) | Poprawny wynik (cz. 2) | Preset | Kat. | Poz. |
|---|---|---|---|---|---|
| W01 | Dwie czarne dziury krążą coraz bliżej | Łączą się w jedną, lżejszą niż suma mas — różnica wypromieniowana jako fale grawitacyjne | `binary-merger` | 🕳️ | 3 |
| W02 | Dwie gwiazdy neutronowe zderzają się | Kilonowa — powstają ciężkie pierwiastki (m.in. złoto) | `binary-merger` | ⭐ | 4 |
| W03 | Gwiazda zbliża się do supermasywnej czarnej dziury | Rozerwanie pływowe — strumień materii i rozbłysk | `tidal-disruption` | 🕳️ | 2 |
| W04 | Księżyc planety wchodzi poniżej granicy Roche’a | Rozpada się i tworzy pierścień wokół planety | `tidal-disruption` | 🪐 | 3 |
| W05 | Kometa przelatuje blisko Jowisza | Rozpada się na fragmenty, które uderzają w planetę (jak Shoemaker-Levy 9) | `tidal-disruption` | 🪐 | 2 |
| W06 | Masywnej gwieździe kończy się paliwo | Kolaps jądra → supernowa → gwiazda neutronowa lub czarna dziura | `stellar-collapse` | ⭐ | 2 |
| W07 | Biały karzeł zabiera materię towarzyszowi | Supernowa typu Ia — całkowite zniszczenie karła | `stellar-collapse` | ⭐ | 4 |
| W08 | Słońce za ok. 5 mld lat | Czerwony olbrzym → mgławica planetarna → biały karzeł | `stellar-collapse` | ⭐ | 1 |
| W09 | Jowisz zyskuje ok. 80× więcej masy | W jądrze zapala się fuzja — staje się czerwonym karłem | `stellar-collapse` | 🪐 | 3 |
| W10 | Słońce nagle znika | Przez ~8 min 20 s nic się nie zmienia, potem Ziemia leci po stycznej | `orbit-change` | 🪐 | 1 |
| W11 | Księżyc nagle znika | Pływy słabną do ok. 1/3 (zostają słoneczne), noce ciemnieją | `orbit-change` | 🌍 | 2 |
| W12 | Satelita na niskiej orbicie hamuje w atmosferze | Spirala w dół i spłonięcie w atmosferze, nie „spadnięcie w pionie” | `orbit-change` | 🚀 | 1 |
| W13 | Planetoida ~10 km uderza w Ziemię | Globalna katastrofa — fala uderzeniowa, pył, „zima impaktowa” | `impact` | 🌍 | 1 |
| W14 | Sonda przelatuje blisko Jowisza | Asysta grawitacyjna — sonda przyspiesza i zmienia kurs | `flyby` | 🚀 | 2 |
| W15 | Kometa zbliża się do Słońca | Warkocz rośnie i zawsze wskazuje od Słońca, nie „za” kometą | `flyby` | 🪐 | 1 |
| W16 | Statek przelatuje przez pierścienie Saturna | Pierścienie są bardzo cienkie, to luźne bryłki lodu z odstępami | `flyby` | 🪐 | 2 |
| W17 | Andromeda zderza się z Drogą Mleczną | Gwiazdy prawie się nie zderzają; powstaje galaktyka eliptyczna | `galaxy-merger` | 🌌 | 2 |
| W18 | Światło odległej galaktyki mija masywną gromadę | Soczewkowanie — łuki / pierścień Einsteina | `lensing` | 🌌 | 3 |
| W19 | Obserwujemy galaktyki w rozszerzającym się Wszechświecie | Im dalsza galaktyka, tym szybciej się oddala (prawo Hubble’a) | `expansion` | 🌌 | 3 |
| W20 | Astronauta wylewa wodę w otwartą przestrzeń | Woda jednocześnie wrze i zamarza w kryształki lodu | `particle-burst` | 🚀 | 1 |
| W21 | Koronalny wyrzut masy leci w stronę Ziemi | Magnetosfera go odbija — zorze, zakłócenia satelitów i sieci | `particle-burst` | 🌍 | 2 |
| W22 | Obiekt wpada do czarnej dziury (widok z daleka) | Zwalnia, czerwienieje i „zamiera” przy horyzoncie | `event-horizon` | 🕳️ | 4 |
| W23 | Astronauta na Księżycu upuszcza młotek i piórko | Spadają jednocześnie (Apollo 15) | `drop-test` | 🌍 | 1 |
| W24 | Ziemia nagle przestaje się obracać | Wszystko nieprzytwierdzone pędzi na wschód z prędkością do ~1670 km/h | `rotation-stop` | 🌍 | 2 |
| W25 | Gwiazda neutronowa szybko wiruje z silnym polem magnetycznym | Pulsar — wiązki promieniowania omiatają przestrzeń jak latarnia | `particle-burst` (wariant `pulsar`) | ⭐ | 3 |
| W26 | Mroźny obłok gazu i pyłu zapada się pod własnym przyciąganiem | Środek rozgrzewa się do milionów stopni i zapala się nowa gwiazda | `stellar-collapse` (wariant `ignition`) | ⭐ | 1 |
| W27 | Skalny okruch leci prosto na pozbawiony powietrza Księżyc | Nie spala się po drodze i uderza w grunt, wybijając krater | `impact` | 🌍 | 1 |
| W28 | Księżyc przyciąga oceany obracającej się Ziemi | Woda wybrzusza się po obu stronach Ziemi naraz — dwa przypływy na dobę | `orbit-change` (wariant `tidal-shift`) | 🌍 | 1 |
| W29 | Księżyc Marsa Fobos powoli zacieśnia orbitę (~1,8 m na stulecie) | Za ok. 50 mln lat uderzy w Marsa albo rozpadnie się w pierścień | `orbit-change` (wariant `spiral-infall`) | 🪐 | 1 |
| W30 | Przenosimy się do innej odległej galaktyki w rozszerzającym się kosmosie | Tam również dalekie galaktyki uciekają od nas we wszystkie strony | `expansion` | 🌌 | 1 |
| W31 | Szybka sonda dociera do Neptuna bez zapasu paliwa do wyhamowania | Mija planetę w szybkim przelocie (jak Voyager 2), robi zdjęcia i leci dalej | `flyby` (wariant `gravity-assist`) | 🚀 | 1 |
| W32 | Mała sonda celowo uderza w niewielką planetoidę (test obrony Ziemi) | Wybita chmura odłamków i odrzut lekko zmieniają orbitę planetoidy (DART) | `impact` | 🚀 | 1 |
| W33 | Lodowy Enceladus jest rozgrzewany pływowo i ma szczeliny na biegunie południowym | Gejzery pary wodnej i lodu tryskają w kosmos, zasilając pierścień E Saturna | `particle-burst` (wariant `water-vacuum`) | 🪐 | 2 |
| W34 | Sonda lecąca do Merkurego przelatuje wielokrotnie blisko Wenus i Merkurego | Hamujące asysty grawitacyjne odbierają jej energię orbitalną i oszczędzają paliwo | `flyby` (wariant `gravity-assist`) | 🚀 | 2 |
| W35 | Pływowe wybrzuszenie oceanów Ziemi nieznacznie wyprzedza Księżyc | Księżyc oddala się o ~3,8 cm rocznie, a ziemska doba stopniowo się wydłuża | `orbit-change` (wariant `tidal-shift`) | 🌍 | 2 |
| W36 | Samotna czarna dziura przelatuje na tle odległej gwiazdy | Mikrosoczewkowanie grawitacyjne przejściowo wzmacnia blask gwiazdy tła | `lensing` | 🕳️ | 2 |
| W37 | Dwie bogate w gaz galaktyki spiralne zaczynają się przenikać | Obłoki gazu sprężają się, wywołując falę narodzin milionów gwiazd i ogony pływowe | `galaxy-merger` | 🌌 | 2 |
| W38 | Międzygwiazdowy obiekt (jak 1I/‘Oumuamua) wpada z nadmierną prędkością w pobliże Słońca | Mija Słońce po otwartej orbicie hiperbolicznej i wraca między gwiazdy | `flyby` (wariant `comet`) | 🪐 | 2 |
| W39 | Dwa zwarte obiekty (czarne dziury / gwiazdy neutronowe) krążą w próżni przez miliony lat | Orbita zacieśnia się po spirali wskutek emisji fal grawitacyjnych | `binary-merger` (wariant `bh-bh`) | 🕳️ | 3 |
| W40 | Skorupa magnetara pęka pod naporem ekstremalnego pola magnetycznego | Przebudowa pola wyzwala gigantyczny rozbłysk promieniowania gamma i X | `particle-burst` (wariant `pulsar`) | ⭐ | 3 |
| W41 | Szybki CME z południowym zwrotem pola magnetycznego uderza w magnetosferę Ziemi | Rekonekcja magnetyczna wywołuje ekstremalną burzę geomagnetyczną i zorze daleko od biegunów | `particle-burst` (wariant `cme-aurora`) | 🌍 | 3 |
| W42 | Aktywna kometa blisko peryhelium uwalnia lekki gaz i cięższe ziarna pyłu | Rozdział na prosty warkocz jonowy i zakrzywiony warkocz pyłowy | `flyby` (wariant `comet`) | 🪐 | 3 |
| W43 | Sonda opada na horyzont zdarzeń czarnej dziury o masie miliardów mas Słońca | Siły pływowe na horyzoncie są znikome — przekracza go nienaruszona | `event-horizon` | 🕳️ | 4 |
| W44 | Namagnesowana plazma wnika do ergosfery wirującej czarnej dziury Kerra | Proces Blandforda–Znajeka wystrzeliwuje relatywistyczne dżety kosztem energii obrotu | `particle-burst` (wariant `pulsar`) | 🕳️ | 4 |
| W45 | Dziś z galaktyki zza kosmologicznego horyzontu zdarzeń zostaje wysłany błysk światła | Przyspieszająca ekspansja sprawia, że foton nie dotrze do Drogi Mlecznej nigdy | `expansion` | 🌌 | 4 |
| W46 | Sonda na wydłużonej orbicie odpala silnik o stałym Δv (efekt Obertha) | Maksymalny przyrost energii mechanicznej uzyskuje w perycentrum | `flyby` (wariant `gravity-assist`) | 🚀 | 4 |
| W47 | Kometa Halleya po przelocie w 1986 roku odlatuje za orbitę Neptuna | Wraca średnio co 76 lat — następny raz w 2061 roku | `flyby` (wariant `comet`) | 🪐 | 1 |
| W48 | Na Apollo 13 wybucha zbiornik tlenu w drodze na Księżyc | Statek oblatuje Księżyc po trajektorii swobodnego powrotu i wraca na Ziemię | `flyby` (wariant `gravity-assist`, `primary: 'mercury'` jako szary Księżyc) | 🚀 | 1 |
| W49 | Żelazny meteoryt ~30 m uderza w pustynię Arizony ~50 000 lat temu | Powstaje Meteor Crater o średnicy ~1,2 km i głębokości 180 m | `impact` (`target: 'earth'`) | 🌍 | 1 |
| W50 | Dwie czarne dziury (29 i 36 M☉) łączą się 1,3 mld lat temu | Fale grawitacyjne docierają do Ziemi i rejestruje je LIGO (14.09.2015) | `binary-merger` (wariant `bh-bh`) | 🕳️ | 1 |
| W51 | Masywna gwiazda w Byku wybucha, a jej światło dociera do Ziemi w 1054 roku | „Gwiazda gość” widoczna w dzień przez prawie miesiąc — dziś Mgławica Kraba | `stellar-collapse` (wariant `core-collapse`) | ⭐ | 1 |
| W52 | Młoda Droga Mleczna i duża galaktyka Gaia-Enceladus przenikają się ~10 mld lat temu | Łączą się w jedną galaktykę; gwiazdy przybysza krążą dziś w Drodze Mlecznej | `galaxy-merger` | 🌌 | 1 |
| W53 | NASA rozbija człon rakiety w zacienionym kraterze Księżyca (LCROSS) | Chmura odłamków ujawnia lód wodny ukryty od miliardów lat | `impact` (`target: 'moon'`, `projectile: 'probe'`) | 🚀 | 1 |
| W54 | Astronomowie fotografują gwiazdy przy zaćmionym Słońcu (1919) | Światło gwiazd zakrzywia się przy Słońcu — potwierdzenie teorii Einsteina | `lensing` | ⭐ | 1 |
| W55 | Astronauta upuszcza młotek na Księżycu | Spada wolniej niż na Ziemi, bo grawitacja jest ~6 razy słabsza | `drop-test` | 🌍 | 1 |
| W56 | Kosmiczny kamień uderza w Marsa 85–290 km od lądownika InSight | Sejsmometr rejestruje drgania i dźwięk „blup”, a orbiter odnajduje nowy krater | `impact` (`target: 'asteroid'` jako rdzawy glob Marsa) | 🪐 | 1 |
| W57 | Czarna dziura M87* otoczona gorącym gazem zostaje sfotografowana (2019) | Świecący pierścień z ciemnym cieniem — grawitacja zagina i połyka światło | `lensing` (`lens: 'black-hole'`) | 🕳️ | 1 |
| W58 | Światło dalekich galaktyk podróżuje przez rozszerzającą się przestrzeń | Fale rozciągają się — przesunięcie ku czerwieni (aż do podczerwieni) | `expansion` | 🌌 | 1 |
| W59 | Słońce, Ziemia i Księżyc ustawiają się w linii (nów i pełnia) | Pływy syzygijne — wyższe przypływy i niższe odpływy niż zwykle | `orbit-change` (wariant `tidal-shift`) | 🌍 | 1 |
| W60 | Planeta wymyka się grawitacji swojej gwiazdy | Leci dalej po stycznej i staje się samotną planetą-włóczęgą | `orbit-change` (wariant `central-disappearance`) | ⭐ | 1 |
| W61 | Słońce osiąga maksimum 11-letniego cyklu aktywności | Bieguny magnetyczne Słońca zamieniają się miejscami; więcej rozbłysków, CME, zórz i burz geomagnetycznych | `particle-burst` (wariant `cme-aurora`) | ⭐ | 2 |
| W62 | Planetoida wielkości domu wpada w atmosferę nad Czelabińskiem (2013) | Eksplozja w powietrzu (~440 kt TNT), fala uderzeniowa wybija szyby na ~500 km² | `impact` | 🌍 | 2 |
| W63 | Sondzie Cassini kończy się paliwo po 22 przelotach między Saturnem a pierścieniami | Celowe zanurzenie w atmosferze Saturna, by nie zanieczyścić Enceladusa i Tytana | `flyby` (wariant `ring-crossing`) | 🪐 | 2 |
| W64 | Ziemia przecina pyłowy szlak pozostawiony przez kometę | Rój meteorów (np. Perseidy z komety Swift-Tuttle) | `flyby` (wariant `comet`) | 🪐 | 2 |
| W65 | Światło supernowej Refsdal biegnie obok masywnej galaktyki w gromadzie MACS J1149 | Krzyż Einsteina z 4 obrazów i trafnie przewidziana „powtórka” wybuchu w 2015 roku | `lensing` | 🌌 | 2 |
| W66 | Pocisk Deep Impact (372 kg) uderza w kometę Tempel 1 z prędkością 37 000 km/h | Krater ~150 m i obłok pyłu; jądro komety w ~75% jest pustą przestrzenią | `impact` | 🚀 | 2 |
| W67 | LIGO i Virgo rejestrują zderzenie dwóch gwiazd neutronowych (GW170817) | Rozbłysk gamma 1,7 s później i kula ognia w NGC 4993 — pierwsze zderzenie „usłyszane” i zobaczone | `binary-merger` (wariant `ns-ns`) | ⭐ | 2 |
| W68 | Nieskończony, wieczny i statyczny Wszechświat — dlaczego noc jest ciemna? | Paradoks Olbersa: skończony wiek Wszechświata i ekspansja osłabiająca światło | `expansion` | 🌌 | 2 |
