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
   - Każde nowo dodane pytanie **musi** w tym samym commicie zostać dopisane do odpowiedniej tabeli poniżej (`pnpm questions:check` weryfikuje pełną zgodność ID między kodem a katalogiem).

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
  - `tidal-disruption`: brak wariantów
  - `stellar-collapse`: `core-collapse` (domyślny), `type-ia`, `planetary-nebula`, `ignition`
  - `orbit-change`: `central-disappearance` (domyślny), `spiral-infall`, `tidal-shift`
  - `impact`: brak wariantów
  - `flyby`: `gravity-assist` (domyślny), `comet`, `ring-crossing`
  - `galaxy-merger`: brak wariantów
  - `lensing`: brak wariantów
  - `expansion`: brak wariantów
  - `particle-burst`: `water-vacuum` (domyślny), `cme-aurora`, `pulsar`
  - `event-horizon`: brak wariantów
  - `drop-test`: brak wariantów
  - `rotation-stop`: brak wariantów

---

## Katalog tematów

### `distance`
| ID | Temat | Kat. |
|---|---|---|
| D01 | Ziemia – Księżyc *(istniejąca Runda 1)* | 🌍 |
| D02 | Ziemia – Słońce | 🪐 |
| D03 | Ziemia – Mars (średnio) | 🪐 |
| D04 | Ziemia – Wenus (największe zbliżenie) | 🪐 |
| D05 | Słońce – Jowisz | 🪐 |
| D06 | Słońce – Neptun | 🪐 |
| D07 | Słońce – Pluton (średnio) | 🪐 |
| D08 | Słońce – wewnętrzna krawędź Pasa Kuipera | 🪐 |
| D09 | Wysokość orbity ISS | 🚀 |
| D10 | Wysokość orbity geostacjonarnej | 🚀 |
| D11 | Ziemia – Teleskop Jamesa Webba (L2) | 🚀 |
| D12 | Ziemia – Voyager 1 (stan na 2026) | 🚀 |
| D13 | Słońce – heliopauza | 🪐 |
| D14 | Słońce – Proxima Centauri | ⭐ |
| D15 | Słońce – Syriusz | ⭐ |
| D16 | Ziemia – Betelgeza | ⭐ |
| D17 | Słońce – centrum Drogi Mlecznej | 🌌 |
| D18 | Średnica dysku Drogi Mlecznej | 🌌 |
| D19 | Droga Mleczna – Andromeda | 🌌 |
| D20 | Ziemia – M87* (pierwsze zdjęcie czarnej dziury) | 🕳️ |

### `speed`
| ID | Temat | Preset | Kat. |
|---|---|---|---|
| S01 | Obrót Ziemi na równiku | `rotating-body` | 🌍 |
| S02 | Obrót Ziemi na szerokości Polski (52°N) | `rotating-body` | 🌍 |
| S03 | Obrót Jowisza na równiku | `rotating-body` | 🪐 |
| S04 | Obrót Wenus na równiku (bardzo wolno!) | `rotating-body` | 🪐 |
| S05 | Ziemia wokół Słońca | `orbiting-body` | 🪐 |
| S06 | Księżyc wokół Ziemi | `orbiting-body` | 🌍 |
| S07 | ISS wokół Ziemi | `orbiting-body` | 🚀 |
| S08 | Słońce wokół centrum Galaktyki | `orbiting-body` | 🌌 |
| S09 | Kometa Halleya w peryhelium | `linear-flyby` | 🪐 |
| S10 | Meteor Perseidów wpadający w atmosferę | `linear-flyby` | 🌍 |
| S11 | Prędkość ucieczki z Ziemi | `linear-flyby` | 🚀 |
| S12 | Voyager 1 względem Słońca | `linear-flyby` | 🚀 |
| S13 | Parker Solar Probe w peryhelium | `linear-flyby` | 🚀 |
| S14 | Światło (impuls Ziemia → Księżyc) | `linear-flyby` | ⭐ |
| S15 | Andromeda zbliżająca się do Drogi Mlecznej | `linear-flyby` | 🌌 |

### `choice` A/B/C/D
| ID | Pytanie | Kat. |
|---|---|---|
| C01 | Która planeta jest najgorętsza? | 🪐 |
| C02 | Ile Ziem zmieściłoby się w Słońcu? | 🪐 |
| C03 | Gdzie jest najwyższa góra Układu Słonecznego? | 🪐 |
| C04 | Która planeta ma najkrótszą dobę? | 🪐 |
| C05 | Na której planecie doba trwa dłużej niż rok? | 🪐 |
| C06 | Z czego głównie składają się pierścienie Saturna? | 🪐 |
| C07 | Ile leci światło ze Słońca do Ziemi? | 🪐 |
| C08 | Która planeta „toczy się” na boku? | 🪐 |
| C09 | Największy księżyc Układu Słonecznego? | 🪐 |
| C10 | Na którym księżycu są jeziora ciekłego metanu? | 🪐 |
| C11 | Ile lat ma Układ Słoneczny? | 🪐 |
| C12 | Dlaczego Pluton nie jest już planetą? | 🪐 |
| C13 | Jaki kolor mają najgorętsze gwiazdy? | ⭐ |
| C14 | Co zasila Słońce? | ⭐ |
| C15 | Najbliższa gwiazda po Słońcu? | ⭐ |
| C16 | Czym ostatecznie stanie się Słońce? | ⭐ |
| C17 | Ile ważyłaby łyżeczka materii gwiazdy neutronowej? | ⭐ |
| C18 | Najczęstszy typ gwiazd w Galaktyce? | ⭐ |
| C19 | Ile trwa droga fotonu z jądra Słońca na powierzchnię? | ⭐ |
| C20 | Ile lat ma Wszechświat? | 🌌 |
| C21 | Ile gwiazd ma Droga Mleczna? | 🌌 |
| C22 | Jakim typem galaktyki jest Droga Mleczna? | 🌌 |
| C23 | Jaki procent Wszechświata to zwykła materia? | 🌌 |
| C24 | Czym jest mikrofalowe promieniowanie tła? | 🌌 |
| C25 | Co robi ciemna energia? | 🌌 |
| C26 | Ile trwa jeden obieg Słońca wokół centrum Galaktyki? | 🌌 |
| C27 | Czym jest horyzont zdarzeń? | 🕳️ |
| C28 | Co oznacza „spaghettyfikacja”? | 🕳️ |
| C29 | Kiedy opublikowano pierwsze zdjęcie cienia czarnej dziury? | 🕳️ |
| C30 | Jak nazywa się czarna dziura w centrum Drogi Mlecznej? | 🕳️ |
| C31 | Czy czarne dziury mogą „wyparować”? | 🕳️ |
| C32 | Kto pierwszy poleciał w kosmos? | 🚀 |
| C33 | Ilu ludzi chodziło po Księżycu? | 🚀 |
| C34 | Jak nazywał się pierwszy sztuczny satelita? | 🚀 |
| C35 | Który obiekt zbudowany przez człowieka jest najdalej od Ziemi? | 🚀 |
| C36 | Kto opisał model heliocentryczny w „De revolutionibus”? | 🚀 |
| C37 | Ile wschodów Słońca na dobę widzą astronauci na ISS? | 🚀 |
| C38 | Ile sekund człowiek zachowa przytomność w próżni bez skafandra? | 🚀 |
| C39 | Dlaczego widzimy zawsze tę samą stronę Księżyca? | 🌍 |
| C40 | Co powoduje pory roku na Ziemi? | 🌍 |

### `what-if` „Co się stanie?”
| ID | Sytuacja (cz. 1 animacji) | Poprawny wynik (cz. 2) | Preset | Kat. |
|---|---|---|---|---|
| W01 | Dwie czarne dziury krążą coraz bliżej | Łączą się w jedną, lżejszą niż suma mas — różnica wypromieniowana jako fale grawitacyjne | `binary-merger` | 🕳️ |
| W02 | Dwie gwiazdy neutronowe zderzają się | Kilonowa — powstają ciężkie pierwiastki (m.in. złoto) | `binary-merger` | ⭐ |
| W03 | Gwiazda zbliża się do supermasywnej czarnej dziury | Rozerwanie pływowe — strumień materii i rozbłysk | `tidal-disruption` | 🕳️ |
| W04 | Księżyc wchodzi poniżej granicy Roche’a | Rozpada się i tworzy pierścień wokół planety | `tidal-disruption` | 🌍 |
| W05 | Kometa przelatuje blisko Jowisza | Rozpada się na fragmenty, które uderzają w planetę (jak Shoemaker-Levy 9) | `tidal-disruption` | 🪐 |
| W06 | Masywnej gwieździe kończy się paliwo | Kolaps jądra → supernowa → gwiazda neutronowa lub czarna dziura | `stellar-collapse` | ⭐ |
| W07 | Biały karzeł zabiera materię towarzyszowi | Supernowa typu Ia — całkowite zniszczenie karła | `stellar-collapse` | ⭐ |
| W08 | Słońce za ok. 5 mld lat | Czerwony olbrzym → mgławica planetarna → biały karzeł | `stellar-collapse` | ⭐ |
| W09 | Jowisz zyskuje ok. 80× więcej masy | W jądrze zapala się fuzja — staje się czerwonym karłem | `stellar-collapse` | 🪐 |
| W10 | Słońce nagle znika | Przez ~8 min 20 s nic się nie zmienia, potem Ziemia leci po stycznej | `orbit-change` | 🪐 |
| W11 | Księżyc nagle znika | Pływy słabną do ok. 1/3 (zostają słoneczne), noce ciemnieją | `orbit-change` | 🌍 |
| W12 | Satelita na niskiej orbicie hamuje w atmosferze | Spirala w dół i spłonięcie w atmosferze, nie „spadnięcie w pionie” | `orbit-change` | 🚀 |
| W13 | Planetoida ~10 km uderza w Ziemię | Globalna katastrofa — fala uderzeniowa, pył, „zima impaktowa” | `impact` | 🌍 |
| W14 | Sonda przelatuje blisko Jowisza | Asysta grawitacyjna — sonda przyspiesza i zmienia kurs | `flyby` | 🚀 |
| W15 | Kometa zbliża się do Słońca | Warkocz rośnie i zawsze wskazuje od Słońca, nie „za” kometą | `flyby` | 🪐 |
| W16 | Statek przelatuje przez pierścienie Saturna | Pierścienie są bardzo cienkie, to luźne bryłki lodu z odstępami | `flyby` | 🪐 |
| W17 | Andromeda zderza się z Drogą Mleczną | Gwiazdy prawie się nie zderzają; powstaje galaktyka eliptyczna | `galaxy-merger` | 🌌 |
| W18 | Światło odległej galaktyki mija masywną gromadę | Soczewkowanie — łuki / pierścień Einsteina | `lensing` | 🌌 |
| W19 | Obserwujemy galaktyki w rozszerzającym się Wszechświecie | Im dalsza galaktyka, tym szybciej się oddala (prawo Hubble’a) | `expansion` | 🌌 |
| W20 | Astronauta wylewa wodę w otwartą przestrzeń | Woda jednocześnie wrze i zamarza w kryształki lodu | `particle-burst` | 🚀 |
| W21 | Koronalny wyrzut masy leci w stronę Ziemi | Magnetosfera go odbija — zorze, zakłócenia satelitów i sieci | `particle-burst` | 🌍 |
| W22 | Obiekt wpada do czarnej dziury (widok z daleka) | Zwalnia, czerwienieje i „zamiera” przy horyzoncie | `event-horizon` | 🕳️ |
| W23 | Astronauta na Księżycu upuszcza młotek i piórko | Spadają jednocześnie (Apollo 15) | `drop-test` | 🌍 |
| W24 | Ziemia nagle przestaje się obracać | Wszystko nieprzytwierdzone pędzi na wschód z prędkością do ~1670 km/h | `rotation-stop` | 🌍 |
| W25 | Gwiazda neutronowa szybko wiruje z silnym polem magnetycznym | Pulsar — wiązki promieniowania omiatają przestrzeń jak latarnia | `particle-burst` (wariant `pulsar`) | ⭐ |
