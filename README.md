# SpaceQuiz

This project was generated using [Angular CLI](https://github.com/angular/angular-cli) version 22.3.0.

## Project setup

The application uses SCSS without routing or SSR. Three.js and its TypeScript
definitions are installed. Angular PWA support includes the manifest and icons in
`public/` and a service worker enabled only in production.

```powershell
pnpm install
pnpm start
pnpm build
```

To check offline behavior, serve `dist/space-quiz/browser` after building, using
HTTPS or localhost. The development server does not enable the service worker.

On Windows, if an old Corepack shim shadows the working pnpm installation, prepend
the working installation directory before running commands:

```powershell
$env:PATH = "$env:APPDATA\npm;$env:PATH"
where.exe pnpm
pnpm --version
```

This requires no Administrator privileges and applies to the current shell and
its subprocesses.

## Development server

To start a local development server, run:

```bash
ng serve
```

Once the server is running, open your browser and navigate to `http://localhost:4200/`. The application will automatically reload whenever you modify any of the source files.

## Code scaffolding

Angular CLI includes powerful code scaffolding tools. To generate a new component, run:

```bash
ng generate component component-name
```

For a complete list of available schematics (such as `components`, `directives`, or `pipes`), run:

```bash
ng generate --help
```

## Building

To build the project run:

```bash
ng build
```

This will compile your project and store the build artifacts in the `dist/` directory. By default, the production build optimizes your application for performance and speed.

## Running unit tests

To execute unit tests with the [Vitest](https://vitest.dev/) test runner, use the following command:

```bash
ng test
```

## Question catalog & AI question ingestion

All quiz questions are cataloged in [`docs/QUESTION-CATALOG.md`](docs/QUESTION-CATALOG.md) and loaded lazily at runtime via `QuestionBankLoader`. New AI-researched question packs are added under `src/app/core/data/questions/batches/` and registered in `src/app/core/data/questions/batches/index.ts`.

Use the built-in CLI to inspect gaps, deduplicate topics, and validate the bank against 3D engine presets and `docs/QUESTION-CATALOG.md`:

```powershell
pnpm questions:status
pnpm questions:search "Wenus"
pnpm questions:check
```

Dedicated Copilot agents and prompts in `.github/agents/` and `.github/prompts/`:
- `question-curator` + `/add-questions` — researches primary astronomical sources and adds a new `batch-NNN-<slug>.data.ts` pack.
- `fact-checker` + `/fact-check-questions` — independently verifies numerical facts, units, distractors, and `https://` sources using a separate model.
- `question-runner` — orchestrates multi-batch question expansion runs sequentially.

## Running end-to-end tests

Install Chromium for Playwright once, then run the mobile quiz session test:

```bash
pnpm exec playwright install chromium
pnpm test:e2e
```

Playwright starts the development server on port 4201 and emulates a touch-enabled
Android phone. The test uses a fixed seed to play five questions across all four
types, then checks that the new record is still shown after returning to the menu
and reloading the page.

## Additional Resources

For more information on using the Angular CLI, including detailed command references, visit the [Angular CLI Overview and Command Reference](https://angular.dev/tools/cli) page.
