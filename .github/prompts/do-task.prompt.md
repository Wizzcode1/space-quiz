---
mode: agent
description: Implement a single task from ROADMAP.md following project instructions
---

Wykonaj zadanie **${input:taskId:Podaj numer zadania z ROADMAP.md, np. 1.1}** z pliku `ROADMAP.md`.

Postępuj ściśle według kroków:
1. Przeczytaj `ROADMAP.md`, `.github/copilot-instructions.md` oraz (jeśli istnieje) `ARCHITECTURE.md`.
2. Zanim zmodyfikujesz pliki, wypisz krótki plan (max 5 punktów): które pliki utworzysz/zmienisz i jakie przypadki brzegowe obsłużysz.
3. Zaimplementuj wyłącznie zakres wskazanego zadania — bez nadmiarowych abstrakcji i bez ruszania kolejnych kroków z roadmapy.
4. Jeśli zadanie dotyczy `core/math` lub `core/state`, napisz testy jednostkowe w Vitest.
5. Po implementacji od razu zaktualizuj `ROADMAP.md`: zmień `[ ]` na `[x]` przy wykonanym zadaniu i dopisz w nawiasie listę głównych utworzonych plików.
6. Po ukończeniu zadania utwórz lokalny commit na bieżącej gałęzi przed rozpoczęciem kolejnego zadania. Nie wykonuj pushu; użytkownik wypycha zmiany ręcznie. Wiadomość commita ma zawierać wyłącznie zwięzły opis wykonanej pracy w dotychczasowym stylu; nie dodawaj treści wiadomości, trailerów, współautorów ani innych metadanych.
