---
mode: agent
description: Independently fact-check a question batch or ID range against primary astronomical sources
---

Przeprowadź niezależny fact-checking pytań dla zakresu: **${input:scope:Podaj plik paczki lub zakres ID, np. batch-001 albo D21-D30 / all}**.

Postępuj ściśle według kroków:
1. Przeczytaj `docs/QUESTION-CATALOG.md`, `.github/copilot-instructions.md` oraz wskazany plik paczki w `src/app/core/data/questions/batches/` (lub bazowe pliki `*.data.ts`, jeśli zakres to `all`).
2. Dla każdego pytania w zakresie zweryfikuj niezależnie w wiarygodnych źródłach (`https://` — NASA, JPL, ESA, ESO, IAU, LIGO, recenzowane dane):
   - poprawność wartości docelowej (`targetKm`, `targetKmS`, `correctIndex`) oraz przeliczeń jednostek,
   - czy pozostałe odpowiedzi `options` są jednoznacznie błędne (brak dwóch prawdziwych odpowiedzi),
   - czy dla wielkości zmiennych (np. orbita eliptyczna, liczba odkrytych księżyców, odległość sondy) w `prompt` lub `explanation` doprecyzowano założenie (np. średnia odległość, peryhelium, stan na dany rok),
   - zgodność parametrów sceny 3D (`radiusKm`, `orbitRadiusKm`, `centralBody`, `latitudeDeg`, `scenario` + `params.variant`) z fizyką pytania,
   - limit **2–3 zdań** w `explanation` oraz działający, adekwatny URL w `source`.
3. Wprowadź niezbędne poprawki merytoryczne bezpośrednio w plikach pytań i zsynchronizuj `docs/QUESTION-CATALOG.md`, jeśli zmienił się temat lub zakres pytania.
4. Uruchom i potwierdź sukces:
   - `pnpm questions:check`
   - `pnpm test --watch=false`
   - `pnpm build`
5. Jeśli wprowadzono poprawki, utwórz lokalny commit bez `git push` ze zwięzłym komunikatem (np. `fix(questions): refine orbital values in batch-001`), bez trailerów i metadanych. Zwróć zwięzły raport zweryfikowanych ID, źródeł i ewentualnych korekt.
