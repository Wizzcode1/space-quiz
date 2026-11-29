# Cosmic Scale — Roadmap

> Zasada pracy: realizujemy po 1 zadaniu na turę. Każde zadanie kończy się działającym buildem (`pnpm build`), przechodzącymi testami (`pnpm test`) i odhaczeniem `[x]`.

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
- [ ] **4.1** Konfiguracja ikon PWA, kolorów paska statusu i weryfikacja działania offline (`ngsw-config.json`) na buildzie produkcyjnym.
- [ ] **4.2** Deploy na wybrany hosting HTTPS i wygenerowanie stałego kodu QR prowadzącego do aplikacji.

## Faza 5: Rozwój (Post-MVP)
- [ ] **5.1** Kolejne rundy dystansowe (Mars, Słońce, Droga Mleczna → Andromeda) z automatycznym doborem domyślnej jednostki.
- [ ] **5.2** Nowe tryby `RoundMode`: `CircumferenceMode` (obwód i promień Ziemi) oraz `RotationMode` (prędkość obrotu Ziemi 3D).
- [ ] **5.3** Tryb gry 5-rundowej (losowanie zestawu pytań), ekran podsumowania i zapis najlepszych wyników w `localStorage`.
