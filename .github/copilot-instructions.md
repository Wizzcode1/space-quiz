# Project Instructions: Cosmic Scale PWA

## Stack & Environment
- Framework: Angular 22 (standalone components, Signals-first, zoneless change detection, `ChangeDetectionStrategy.OnPush`).
- Language: TypeScript (strict mode enabled, no `any`).
- 3D Rendering: Three.js (raw library, no Angular wrapper libraries).
- Touch/Input: Native Pointer Events API (`pointerdown`, `pointermove`, `pointerup`, `pointercancel` with `setPointerCapture`).
- Tests: Vitest (`pnpm test`).
- Target: Mobile-first PWA (Android Chrome & iOS Safari), portrait and landscape.

## Architectural Rules
1. **Strict Separation of Concerns**:
   - `src/app/core/math/` — pure TypeScript math only. Zero imports from `@angular/*` or `three`. Every module MUST have Vitest unit tests.
   - `src/app/engine/` — all Three.js code and Pointer Events handling. UI components NEVER import `three` directly.
   - `src/app/core/state/` — Angular Signals store (`GameStore`) acting as the single bridge between `engine` and `ui`.
   - `src/app/ui/` — dumb/presentational HUD components bound to `GameStore` signals.
2. **Base Unit Rule**:
   - All internal distances are stored and calculated strictly in **kilometers (`km`)**.
   - Unit conversion happens exclusively at the UI boundary via `unit-converter.ts`.
3. **Extensibility via Strategy Pattern**:
   - Each round type implements `RoundMode` interface inside `src/app/engine/modes/` (e.g., `DistanceMode` for MVP; future: `CircumferenceMode`, `RotationMode`).
4. **WebGL Memory & Performance**:
   - Cap `renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2))`.
   - Always implement `dispose()` cleaning up geometries, materials, renderers, event listeners, and `cancelAnimationFrame`.
5. **Mobile UX**:
   - Never rely on hover states or mouse wheel as the only interaction.
   - Respect `env(safe-area-inset-*)` in HUD layout for notched phones.

## Question Bank Expansion (AI Agents)
- Living catalog & authoring reference: `docs/QUESTION-CATALOG.md` (must stay 1:1 synced with code IDs).
- New question batches go into `src/app/core/data/questions/batches/batch-NNN-<slug>.data.ts` and are registered in `src/app/core/data/questions/batches/index.ts` (loaded lazily via `QuestionBankLoader` to keep the initial bundle small).
- Before authoring questions, run `pnpm questions:status` (next IDs & priority pools) and `pnpm questions:search "<query>"` (deduplication).
- Validate every question change with `pnpm questions:check`, `pnpm test --watch=false`, and `pnpm build`.

## Workflow Rules
- Execute ONLY the single task requested from `ROADMAP.md` (or the requested question batch when running `/add-questions` / `/fact-check-questions`). Do not add unrequested features or refactor unrelated files.
- After implementing a roadmap task, immediately mark its item `[x]` in `ROADMAP.md` with a 1-line note of touched files.
- After completing each task, create a local commit on the current branch before starting another task. Never push; the user pushes manually.
- Use a commit message with only a concise description of the completed work, matching the existing commit style (for example, `feat(ui): add welcome screen`). Do not add a message body, trailers, co-author lines, or other metadata.
