---
mode: agent
description: Research, author, and validate a new batch of astronomy quiz questions from primary sources
---

Wyszukaj w wiarygodnych źródłach astronomicznych i dodaj nową paczkę pytań: **${input:topic:Podaj temat lub pulę pytań, np. księżyce lodowe / czarne dziury / auto (uzupełnij najmniejsze pule)}** (docelowa liczba pytań: **${input:count:Podaj liczbę pytań w paczce, np. 8}**).

Postępuj ściśle według kroków:
1. Przeczytaj `docs/QUESTION-CATALOG.md`, `.github/copilot-instructions.md`, `src/app/core/questions/question.model.ts` oraz `src/app/core/questions/question.validator.ts`.
2. Uruchom `pnpm questions:status`, aby sprawdzić następne wolne ID (`D..`, `S..`, `C..`, `W..`), niedoważone kategorie (`< 10` lub najrzadsze) oraz najmniejsze pule `(kind, difficulty)`. Jeśli temat to `auto`, wybierz zagadnienia uzupełniające najrzadsze pule i kategorie.
3. Zanim napiszesz jakiekolwiek pytanie, wyszukaj kandydatów przez `pnpm questions:search "<słowo kluczowe>"` (bez polskich znaków lub z nimi) i upewnij się, że temat, obiekt ani zjawisko nie duplikują istniejących pytań.
4. Każde pytanie oprzyj na aktualnym źródle instytucjonalnym lub pierwotnym (`https://` — NASA, JPL, ESA, ESO, IAU, LIGO, JWST, recenzowane publikacje). Zweryfikuj dokładne wartości liczbowe, jednostki bazowe (`km` dla `distance`, `km/s` dla `speed`), sensowność dystraktorów `A–D` oraz zgodność z dozwolonymi presetami i wariantami 3D opisanymi w `docs/QUESTION-CATALOG.md`:
   - `explanation`: dokładnie **2–3 zdania** po polsku, zwięzłe i konkretne.
   - `rotating-body`: `subject.radiusKm` jest wymagany (`> 0`); dla szerokości innej niż równik podaj `latitudeDeg`.
   - `orbiting-body`: dla układów spoza domyślnych orbit wokół Ziemi/Słońca podaj jawnie `orbitRadiusKm` oraz `centralBody`.
   - `what-if`: używaj wyłącznie wspieranych `scenario` i dozwolonych wartości `params.variant` z `SCENARIO_VARIANT_RULES`.
5. Utwórz nowy plik paczki `src/app/core/data/questions/batches/batch-NNN-<slug>.data.ts` (gdzie `NNN` to kolejny trzycyfrowy numer paczki, np. `001`), wyeksportuj z niego tablicę `readonly Question[]` i zarejestruj ją w `src/app/core/data/questions/batches/index.ts`. Nie dopisuj nowych pytań do bazowych plików `distance.data.ts`, `speed.data.ts`, `choice.data.ts`, `what-if.data.ts`.
6. Dopisz wszystkie nowe pytania do odpowiednich tabel (`distance`, `speed`, `choice`, `what-if`) w `docs/QUESTION-CATALOG.md`.
7. Uruchom kolejno:
   - `pnpm questions:check`
   - `pnpm test --watch=false`
   - `pnpm build`
   Wszystkie trzy polecenia muszą zakończyć się sukcesem bez błędów.
8. Utwórz lokalny commit na bieżącej gałęzi (bez `git push`) ze zwięzłym opisem w stylu repozytorium (np. `feat(questions): add batch-001 icy moons questions`), bez treści dodatkowej, trailerów ani linii współautorów.
