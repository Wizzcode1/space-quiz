# Cosmic Scale — Roadmap

> Zasada pracy: realizujemy po 1 zadaniu na turę. Każde zadanie kończy się działającym buildem (`pnpm build`), przechodzącymi testami (`pnpm test`) i odhaczeniem `[x]`.

## Założenia gry (docelowo)
- **Ekran powitalny** → **sesja 5 pytań** → **podsumowanie** (max `5 × 1000 = 5000` pkt, rekord w `localStorage`).
- **Rozwijalna baza pytań (min. 100 na start, docelowo rozszerzana przez agentów AI)** w 4 typach — żywy rejestr tematów w `docs/QUESTION-CATALOG.md`:

| Typ (`kind`) | Min. na start | Interakcja | Wizualizacja | Punktacja |
|---|---|---|---|---|
| `distance` | ≥ 20 | suwak log / gest / wpisanie liczby | 2 ciała + „duch” strzału (istniejący `DistanceMode`) | log `0–1000` |
| `speed` | ≥ 15 | suwak log prędkości | obiekt porusza się z **zgadywaną** prędkością (kompresja czasu), na reveal — z prawdziwą | log `0–1000` |
| `choice` | ≥ 40 | odpowiedzi **A/B/C/D** | opcjonalny „showcase” (obracające się ciało) | `1000 / 0` |
| `what-if` | ≥ 25 | „Co się stanie?” — animacja cz. 1 → pauza → **A/B/C/D** → animacja cz. 2 | presety scenariuszy (`ScenarioMode`) | `1000 / 0` |

- Każde pytanie ma `explanation` (2–3 zdania ciekawostki) i `source` (NASA/ESA/ESO/JPL/NIST). Pytania `what-if` dodatkowo `theory` (3–5 zdań teorii).
- Losowanie 5 pytań: max 2 tego samego typu, min. 1 `what-if`, rampa trudności (`1,1,2,2,3`), unikanie powtórek z ostatnich sesji (ze stopniowym luzowaniem najstarszej historii).

### Model pytania (kontrakt dla Fazy 5–9)
```ts
type QuestionKind = 'distance' | 'speed' | 'choice' | 'what-if';
type Category = 'solar-system' | 'stars' | 'galaxies-cosmology' | 'black-holes' | 'exploration' | 'earth-moon';

interface QuestionBase {
  id: string;               // 'D01', 'S07', 'C12', 'W03'
  kind: QuestionKind;
  category: Category;
  difficulty: 1 | 2 | 3;
  prompt: string;           // PL
  explanation: string;      // 2–3 zdania
  source: string;           // URL
}
interface DistanceQuestion extends QuestionBase { kind: 'distance'; bodies: [BodyRef, BodyRef]; targetKm: number; scale: { minKm: number; maxKm: number }; defaultUnit: DistanceUnit }
interface SpeedQuestion    extends QuestionBase { kind: 'speed'; preset: SpeedPresetId; subject: BodyRef; targetKmS: number; scale: { minKmS: number; maxKmS: number }; defaultUnit: SpeedUnit; orbitRadiusKm?: number; centralBody?: BodyRef; latitudeDeg?: number }
interface ChoiceQuestion   extends QuestionBase { kind: 'choice'; options: [string, string, string, string]; correctIndex: 0 | 1 | 2 | 3; showcase?: BodyRef }
interface WhatIfQuestion   extends QuestionBase { kind: 'what-if'; scenario: ScenarioPresetId; params?: Record<string, number | string>; options: [string, string, string, string]; correctIndex: 0 | 1 | 2 | 3; theory: string }
type Question = DistanceQuestion | SpeedQuestion | ChoiceQuestion | WhatIfQuestion;
```

---

## Faza 0: Fundament
- [x] **0.1** Konfiguracja mobilna (`index.html` viewport, `styles.scss` z `touch-action: none`, `manifest.webmanifest` w trybie `standalone` z ciemnym tłem `#05070e`). (src/index.html, src/styles.scss, public/manifest.webmanifest)
- [x] **0.2** Utworzenie szkieletu katalogów: `src/app/core/{math,data,state}`, `src/app/engine/modes`, `src/app/ui/{canvas,hud,reveal}` oraz pliku `ARCHITECTURE.md`.

## Faza 1: Logika domenowa i matematyka (czysty TS + Vitest)
- [x] **1.1** `core/math/log-scale.ts` — funkcje `normalizedToDistanceKm(x, minKm, maxKm)` oraz `distanceKmToNormalized(km, minKm, maxKm)` w skali logarytmicznej z clampingiem do `[0, 1]` + testy Vitest (w tym wartości brzegowe i odwracalność). (src/app/core/math/log-scale.ts, src/app/core/math/log-scale.spec.ts)
- [x] **1.2** `core/math/unit-converter.ts` — konwersja dwukierunkowa między `km` a jednostkami (`km`, `thousand_km`, `million_km`, `earth_diameters`, `au`, `light_years`) + formatter liczb przyjazny dla UI + testy Vitest. (src/app/core/math/unit-converter.ts, src/app/core/math/unit-converter.spec.ts)
- [x] **1.3** `core/math/scoring.ts` — logarytmiczny algorytm punktacji `0–1000` oparty o `|log10(guess) - log10(target)|` oraz wyliczenie mnożnika błędu (np. „2.1× za daleko”) + testy Vitest. (src/app/core/math/scoring.ts, src/app/core/math/scoring.spec.ts)
- [x] **1.4** `core/data/rounds.data.ts` i `core/state/game.store.ts` — definicja Rundy 1 (Ziemia–Księżyc: cel `384_400 km`, promień Ziemi `6_371 km`, promień Księżyca `1_737 km`, zakres skali `15_000 – 5_000_000 km`) oraz store na Angular Signals (fazy `GUESSING` | `REVEAL`, `currentDistanceKm`, `selectedUnit`, `lastResult`, akcje `setDistanceKm`, `submitGuess`, `resetRound`). (src/app/core/data/rounds.data.ts, src/app/core/state/game.store.ts, src/app/core/state/game.store.spec.ts)

## Faza 2: Silnik Three.js i gesty (MVP Runda 1)
- [x] **2.1** `engine/scene-manager.ts` — inicjalizacja sceny Three.js, kamery perspektywicznej, oświetlenia, tła gwiezdnego (`THREE.Points`), obsługi `ResizeObserver` i pełnego `dispose()`. (src/app/engine/scene-manager.ts)
- [x] **2.2** `engine/modes/round-mode.interface.ts` oraz `engine/modes/distance-mode.ts` — dwie sfery (niebiesko-zielona Ziemia, szary Księżyc), prawdziwe proporcje promieni i dystansu, dynamiczne oddalanie kamery tak, by oba ciała zawsze mieściły się w kadrze, oraz subtelny pierścień/marker wokół ciała, gdy jego rozmiar ekranowy spada poniżej 8 px. (src/app/engine/modes/round-mode.interface.ts, src/app/engine/modes/distance-mode.ts)
- [x] **2.3** `engine/gesture-controller.ts` — obsługa Pointer Events API: przeciąganie 1 palcem w poziomie (zmiana znormalizowanej skali z płynnym dampingiem), pinch-to-zoom 2 palcami oraz fallback kółka myszy do testów na desktopie. (src/app/engine/gesture-controller.ts)
- [x] **2.4** Animacja fazy `REVEAL` w `DistanceMode` — zostawienie półprzezroczystego „ducha” Księżyca w miejscu strzału, płynna interpolacja prawdziwego Księżyca na `384_400 km`, linia łącząca i automatyczne wykadrowanie kamery na wszystkie trzy punkty. (src/app/engine/modes/distance-mode.ts)

## Faza 3: Interfejs użytkownika (HUD) i spięcie MVP
- [x] **3.1** `ui/canvas/space-canvas.component.ts` — osadzenie `SceneManager`, `DistanceMode` i `GestureController` w komponencie Angulara z dwukierunkową synchronizacją z `GameStore`. (src/app/ui/canvas/space-canvas.component.ts)
- [x] **3.2** `ui/hud/distance-hud.component.ts` — górna belka z pytaniem rundy i dolny panel mobilny: odczyt odległości na żywo, pole ręcznego wpisania liczby (synchronizowane z 3D), selektor jednostek (`km`, `tys. km`, `średnice Ziemi`) i przycisk „Sprawdź”. (src/app/ui/hud/distance-hud.component.ts)
- [x] **3.3** `ui/reveal/reveal-panel.component.ts` — nakładka podsumowania rundy po kliknięciu „Sprawdź”: Twój strzał vs rzeczywistość, punkty `0–1000`, krótkie porównanie skali (ile średnic Ziemi) i przycisk „Zagraj ponownie”. (src/app/ui/reveal/reveal-panel.component.ts; spięcie MVP: src/app/app.ts, src/app/app.html, src/app/app.scss, src/app/app.spec.ts)

## Faza 4: PWA i dystrybucja QR
> Można zrobić teraz (wczesny feedback na telefonie) — po Fazie 10 jest ponowny deploy (10.4).
- [x] **4.1** Konfiguracja ikon PWA (192/512 + maskable), `theme-color` / `apple-mobile-web-app-status-bar-style`, `ngsw-config.json` (prefetch app shell, lazy dla assetów) i weryfikacja offline na buildzie produkcyjnym (Lighthouse PWA ≥ 90). (public/icons/icon-maskable-192x192.png, public/icons/icon-maskable-512x512.png, public/manifest.webmanifest, ngsw-config.json, src/index.html)
- [x] **4.2** Deploy na hosting HTTPS (GitHub Pages), stały adres, skrypt `pnpm qr` generujący `qr.svg` z adresem aplikacji. (docs/DEPLOY.md, scripts/qr.mjs, .github/workflows/deploy-pages.yml, qr.svg)

## Faza 5: Model pytań i silnik sesji (czysty TS + Vitest)
- [x] **5.1** `core/questions/question.model.ts` — typy z sekcji „Model pytania”, `BodyRef`, `SpeedPresetId`, `ScenarioPresetId`, type guardy oraz `validateQuestion()` / `validateQuestionBank()` (unikalne ID, prefiks ID zgodny z `kind`, 4 opcje, `correctIndex` w zakresie, `target` w `scale`, długość `explanation`/`theory`) + testy. (src/app/core/questions/question.model.ts, src/app/core/questions/question.validator.ts, question.model.spec.ts, question.validator.spec.ts)
- [x] **5.2** Refaktor `GameStore` → `QuizSessionStore`: fazy `WELCOME | QUESTION | REVEAL | SUMMARY`, lista 5 pytań, `currentIndex`, odpowiedź jako unia per `kind` (`{ kind: 'distance', km }`, `{ kind: 'choice', index }` …), `results[]`, `totalScore` (computed), akcje `startSession`, `answer`, `next`, `finish`, `backToMenu`. Runda Ziemia–Księżyc migruje do pytania `D01`; usunięcie `rounds.data.ts`. Testy przejść faz. (src/app/core/state/quiz-session.store.ts, src/app/core/data/questions/distance.data.ts, src/app/core/state/quiz-session.store.spec.ts)
- [x] **5.3** `core/quiz/question-picker.ts` — losowanie 5 pytań z seedowanym RNG (mulberry32), ograniczenia: max 2 tego samego `kind`, min. 1 `what-if`, rampa trudności, wykluczenie ID z historii; tasowanie opcji A–D z przemapowaniem `correctIndex`. Testy deterministyczne (stały seed, 1000 losowań → żadne ograniczenie nie złamane). (src/app/core/quiz/question-picker.ts, src/app/core/quiz/rng.ts, question-picker.spec.ts, rng.spec.ts)
- [x] **5.4** Punktacja i jednostki prędkości: `scoreChoice()` (1000/0), `scoreSpeed()` (reuse log), uogólnienie `log-scale.ts` na dowolną wielkość; `core/math/speed-converter.ts` (`km_h`, `km_s`, `m_s`, `percent_c`) + formatter + porównania („3× szybciej niż kula karabinowa”). Testy. (src/app/core/math/scoring.ts, log-scale.ts, speed-converter.ts i testy; src/app/core/state/quiz-session.store.ts)
- [x] **5.5** `core/storage/score-storage.ts` — rekord, ostatnie 10 wyników, historia ID z 3 ostatnich sesji; klucz z wersją schematu (`cosmic-scale:v1`), odporność na brak/uszkodzony `localStorage` (try/catch, fallback in-memory). Testy z mockiem storage. (src/app/core/storage/score-storage.ts, score-storage.spec.ts)

## Faza 6: Ekrany i przepływ gry (Angular, standalone + Signals)
- [x] **6.1** `ui/welcome/welcome-screen.component.ts` — tytuł, animowane tło gwiezdne (reuse `SceneManager` w trybie „idle”: powolny dryf kamery), zasady w 3 punktach (5 pytań, 4 typy, max 5000 pkt), rekord z `ScoreStorage`, przycisk „Start” (duży, kciukiem), `prefers-reduced-motion`. (src/app/ui/welcome/*, src/app/ui/canvas/space-canvas.component.ts, src/app/engine/scene-manager.ts)
- [x] **6.2** `ui/quiz/quiz-shell.component.ts` — kontener sesji: pasek postępu `1/5` + suma punktów, `@switch` po `question.kind` (HUD + tryb silnika), przejścia między pytaniami (fade + zmiana trybu w `SpaceCanvas`), obsługa „Wyjdź do menu” z potwierdzeniem. `SpaceCanvas` przyjmuje aktywny `RoundMode` zamiast stałego `DistanceMode`. (src/app/ui/quiz/*, src/app/ui/canvas/space-canvas.component.ts, src/app/app.*)
- [x] **6.3** `ui/hud/choice-panel.component.ts` — 4 przyciski A/B/C/D (siatka 2×2 na mobile), blokada po wyborze, podświetlenie poprawnej/błędnej, klawisze `1–4` / `A–D` na desktopie, `aria-live` dla wyniku. Używany przez `choice` i `what-if`. (src/app/ui/hud/choice-panel.component.ts, choice-panel.component.spec.ts, src/app/ui/quiz/quiz-shell.component.*)
- [x] **6.4** `ui/summary/summary-screen.component.ts` — wynik końcowy z animowanym licznikiem, lista 5 pytań (✓/✗ lub punkty + mnożnik błędu), „Nowy rekord!”, przyciski „Zagraj ponownie” i „Menu”; zapis do `ScoreStorage`. (src/app/ui/summary/*, src/app/app.ts, src/app/app.html)
- [x] **6.5** Uogólnienie `reveal-panel` na wszystkie typy: sekcja wyniku per `kind`, `explanation`, link do źródła, dla `what-if` karta „Teoria” (3–5 zdań), przycisk „Dalej” / „Wynik” na ostatnim pytaniu. (src/app/ui/reveal/reveal-panel.component.ts, src/app/ui/reveal/reveal-panel.component.spec.ts)

## Faza 7: Silnik — nowe tryby wizualizacji
- [x] **7.1** Uogólnienie `DistanceMode`: konfiguracja z `DistanceQuestion` (`bodies`, `targetKm`, `scale`), obsługa skal AU / lata świetlne (ciała jako markery + etykiety, gdy promień < 1 px; logarytmiczne wykadrowanie), usunięcie stałych Ziemia–Księżyc. (src/app/engine/modes/distance-mode.ts, src/app/ui/quiz/quiz-shell.component.ts)
- [x] **7.2** `engine/bodies/body-factory.ts` — proceduralne ciała z `BodyRef`: planeta (gradient/noise w shaderze, opcjonalne pierścienie), gwiazda (sfera emisyjna + sprite glow, kolor z temperatury), czarna dziura (czarna sfera + dysk akrecyjny), galaktyka (spiralna chmura `Points`), kometa (jądro + warkocz cząsteczkowy skierowany od Słońca), statek/sonda (prosty marker). Współdzielone geometrie/materiały, `dispose()`. (src/app/engine/bodies/body-factory.ts, src/app/engine/bodies/body-factory.spec.ts)
- [x] **7.3** `engine/modes/speed-mode.ts` — preset `rotating-body`: obracająca się Ziemia z markerem na równiku/szerokości 52°N, podczas zgadywania obrót z **zgadywaną** prędkością (stała kompresja czasu pokazywana w HUD: „1 s = 1 h”), na reveal „duch” markera vs prawdziwy; sterowanie przez istniejący `GestureController` (wartość znormalizowana). (src/app/engine/modes/speed-mode.ts, src/app/engine/modes/speed-presets/rotating-body.ts, src/app/ui/canvas/space-canvas.component.ts, src/app/ui/quiz/quiz-shell.component.ts)
- [x] **7.4** Presety `orbiting-body` (ISS/Księżyc/Ziemia po orbicie, ślad orbity) i `linear-flyby` (kometa, sonda, impuls światła Ziemia→Księżyc; obiekt porównawczy — pocisk/samolot jako drugi tor). Automatyczna kompresja czasu tak, by animacja trwała 2–6 s. (src/app/engine/modes/speed-presets/*, src/app/engine/modes/speed-mode.*)
- [x] **7.5** `ui/hud/speed-hud.component.ts` — odczyt prędkości na żywo, input, selektor jednostek (`km/h`, `km/s`, `% c`), kompresja czasu, „Sprawdź”. (src/app/ui/hud/speed-hud.component.ts, src/app/core/state/quiz-session.store.ts, src/app/ui/canvas/space-canvas.component.ts, src/app/ui/quiz/quiz-shell.component.*)
- [x] **7.6** `engine/modes/choice-mode.ts` — lekki tryb dla pytań A/B/C/D: opcjonalny `showcase` (obracające się ciało z `BodyFactory`) lub samo tło gwiezdne; minimalny koszt GPU. (src/app/engine/modes/choice-mode.ts, src/app/ui/quiz/quiz-shell.component.*, src/app/ui/quiz/quiz-shell.component.spec.ts)

## Faza 8: Tryb „Co się stanie?” (`what-if`)
- [x] **8.1** `engine/scenarios/scenario.interface.ts` + `engine/modes/scenario-mode.ts` + `engine/anim/timeline.ts` — API presetu: `build(params)`, `playSetup()` (cz. 1 do punktu pauzy, pętla „napięcia” w pauzie), `playOutcome()` (cz. 2), `skip()`, `dispose()`; własna mini-oś czasu (tweeny, easing, `await`), obsługa `prefers-reduced-motion` (statyczne klatki), rejestr presetów z `import()` (lazy chunk per preset). Testy osi czasu. (src/app/engine/scenarios/*, src/app/engine/anim/*, src/app/engine/modes/scenario-mode.*)
- [x] **8.2** Presety — partia 1 (ekstremalna fizyka): `binary-merger` (wariant BH–BH: inspiral, zmarszczki fal grawitacyjnych na siatce czasoprzestrzeni, „ringdown”; wariant NS–NS: kilonowa — błysk + rozbłysk cząstek), `tidal-disruption` (ciało rozciągane w strumień → pierścień / dysk), `stellar-collapse` (warianty: supernowa z kolapsu jądra, supernowa Ia, czerwony olbrzym → mgławica planetarna → biały karzeł, zapłon gwiazdy). (src/app/engine/scenarios/presets/*, src/app/engine/scenarios/scenario-registry.ts)
- [x] **8.3** Presety — partia 2 (mechanika orbitalna): `orbit-change` (zniknięcie ciała centralnego z opóźnieniem 8 min 20 s, spiralne opadanie satelity, zmiana pływów), `impact` (uderzenie, fala uderzeniowa, wyrzut materii, chmura pyłu), `flyby` (asysta grawitacyjna, kometa przy Słońcu — warkocz, przelot przez pierścienie), `galaxy-merger` (2 chmury gwiazd, pływowe ogony, galaktyka eliptyczna). (src/app/engine/scenarios/presets/*, src/app/engine/scenarios/scenario-registry.ts)
- [x] **8.4** Presety — partia 3 (efekty): `lensing` (soczewkowanie / pierścień Einsteina — shader zniekształcenia tła), `expansion` (siatka galaktyk rozszerzająca się, przesunięcie ku czerwieni), `particle-burst` (woda w próżni, CME → zorza, wiązki pulsara), `event-horizon` (spadający obiekt: widok z daleka — zwalnia i czerwienieje), `drop-test` (młotek i piórko), `rotation-stop` (nagłe zatrzymanie obrotu). (src/app/engine/scenarios/presets/*, src/app/engine/scenarios/scenario-registry.ts)
- [x] **8.5** `ui/hud/what-if-hud.component.ts` — przepływ: cz. 1 animacji → overlay „Co się stanie?” z `choice-panel` → cz. 2 → reveal z kartą „Teoria”; przycisk „Pomiń animację”, „Powtórz animację” na reveal. (src/app/ui/hud/what-if-hud.component.*, src/app/ui/canvas/space-canvas.component.ts, src/app/ui/hud/choice-panel.component.ts, src/app/ui/quiz/quiz-shell.component.*)

## Faza 9: Baza pytań (startowe 100 + rozbudowa AI)
> Każde pytanie: treść PL, `explanation`, `source`, poprawne wartości liczbowe z jednostkami SI w danych. Żywy katalog tematów: `docs/QUESTION-CATALOG.md` (kolejne paczki pytań w `src/app/core/data/questions/batches/`). Wartości liczbowe i fakty weryfikuje 9.6 oraz `fact-checker`.
- [x] **9.1** Pytania `distance` **D01–D20** (zakresy `scale` dobrane tak, by cel nie leżał na brzegu; domyślna jednostka per pytanie). (src/app/core/data/questions/distance.data.ts)
- [x] **9.2** Pytania `speed` **S01–S15** (preset, kompresja czasu, obiekt porównawczy). (src/app/core/data/questions/speed.data.ts)
- [x] **9.3** Pytania `choice` **C01–C20** (dystraktory wiarygodne, tego samego rzędu wielkości). (src/app/core/data/questions/choice.data.ts)
- [x] **9.4** Pytania `choice` **C21–C40**. (src/app/core/data/questions/choice.data.ts, ROADMAP.md)
- [x] **9.5** Pytania `what-if` **W01–W25** z `theory` (3–5 zdań, bez żargonu, z jedną liczbą „wow”) i parametrami presetów. (src/app/core/data/questions/what-if.data.ts)
- [ ] **9.6** Fact-check całej bazy (osobny model) + `question-bank.spec.ts`: rozkład min. `20/15/40/25`, spójność z `docs/QUESTION-CATALOG.md`, unikalność ID i promptów, presety/warianty istnieją w rejestrze, każda kategoria ≥ 10 pytań, każda trudność ≥ 20 pytań. Raport poprawek w `docs/FACT-CHECK.md`. (src/app/core/data/questions/question-bank.spec.ts, docs/FACT-CHECK.md)

## Faza 10: Szlify i release
- [x] **10.1** Wydajność mobile: limit DPR (`min(devicePixelRatio, 2)`), lazy-load presetów scenariuszy, pauza renderu przy `visibilitychange`, budżet 60 FPS na średnim Androidzie, brak wycieków po 5 pytaniach (heap snapshot). (src/app/engine/render-budget.ts, render-budget.spec.ts, scene-manager.ts, scene-manager.spec.ts, scenarios/scenario-registry.spec.ts; pomiar FPS i heap snapshot na fizycznym Androidzie — do ręcznej weryfikacji)
- [x] **10.2** Haptyka (`navigator.vibrate` przy odpowiedzi), opcjonalne dźwięki (wycisz domyślnie), dostępność: focus, kontrast, `aria-live`, obsługa klawiatury w całej sesji. (src/app/ui/answer-feedback.service.ts, src/app/ui/answer-feedback.service.spec.ts, src/app/ui/focus-on-enter.directive.ts; HUD i ekrany sesji, src/styles.scss)
- [x] **10.3** E2E Playwright (viewport mobilny): pełna sesja 5 pytań każdego typu z seedem, zapis rekordu, powrót do menu. (e2e/quiz-session.e2e.ts, playwright.config.ts, package.json, pnpm-lock.yaml, .gitignore, README.md)
- [ ] **10.4** Aktualizacja `ngsw-config.json` (nowe chunki presetów), ponowny deploy, test offline całej sesji, QR bez zmian. (ngsw-config.json)
