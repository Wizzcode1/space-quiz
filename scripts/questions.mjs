#!/usr/bin/env node
import fs from 'node:fs';
import { registerHooks } from 'node:module';
import path from 'node:path';
import { fileURLToPath, pathToFileURL } from 'node:url';
import ts from 'typescript';

registerHooks({
  resolve(specifier, context, nextResolve) {
    if (
      (specifier.startsWith('./') || specifier.startsWith('../')) &&
      !/\.(c|m)?(ts|js|json)$/.test(specifier) &&
      context.parentURL
    ) {
      const parentDir = path.dirname(fileURLToPath(context.parentURL));
      const directTs = path.resolve(parentDir, `${specifier}.ts`);
      if (fs.existsSync(directTs)) {
        return { url: pathToFileURL(directTs).href, shortCircuit: true };
      }
      const indexTs = path.resolve(parentDir, specifier, 'index.ts');
      if (fs.existsSync(indexTs)) {
        return { url: pathToFileURL(indexTs).href, shortCircuit: true };
      }
    }
    return nextResolve(specifier, context);
  },
  load(url, context, nextLoad) {
    if (url.endsWith('.ts')) {
      const filePath = fileURLToPath(url);
      const raw = fs.readFileSync(filePath, 'utf8');
      const transpiled = ts.transpileModule(raw, {
        fileName: filePath,
        compilerOptions: {
          module: ts.ModuleKind.ESNext,
          target: ts.ScriptTarget.ES2022,
          verbatimModuleSyntax: false,
        },
      });
      return {
        format: 'module',
        shortCircuit: true,
        source: transpiled.outputText,
      };
    }
    return nextLoad(url, context);
  },
});

const repoRoot = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const catalogPath = path.join(repoRoot, 'docs', 'QUESTION-CATALOG.md');

const [bankMod, batchesMod, auditMod, modelMod] = await Promise.all([
  import(pathToFileURL(path.join(repoRoot, 'src/app/core/data/questions/question-bank.ts')).href),
  import(pathToFileURL(path.join(repoRoot, 'src/app/core/data/questions/batches/index.ts')).href),
  import(pathToFileURL(path.join(repoRoot, 'src/app/core/questions/question-bank.audit.ts')).href),
  import(pathToFileURL(path.join(repoRoot, 'src/app/core/questions/question.model.ts')).href),
]);

const { ALL_QUESTIONS, pickSessionQuestions } = bankMod;
const { QUESTION_BATCHES, BATCH_QUESTIONS } = batchesMod;
const { auditQuestionBank, parseCatalogQuestionIds, searchQuestions, summarizeQuestionBank } =
  auditMod;
const { DIFFICULTY_LEVELS, DIFFICULTY_NAMES } = modelMod;

const rawArgs = process.argv.slice(2);
const flags = new Set(rawArgs.filter((arg) => arg.startsWith('--')));
const kvFlags = Object.fromEntries(
  rawArgs
    .filter((arg) => arg.startsWith('--') && arg.includes('='))
    .map((arg) => {
      const idx = arg.indexOf('=');
      return [arg.slice(2, idx), arg.slice(idx + 1)];
    }),
);
const positional = rawArgs.filter((arg) => !arg.startsWith('--'));
const command = positional[0] ?? 'status';
const asJson = flags.has('--json');

function loadCatalogIds() {
  if (!fs.existsSync(catalogPath)) {
    return { exists: false, ids: [], duplicates: [] };
  }
  const markdown = fs.readFileSync(catalogPath, 'utf8');
  return { exists: true, ...parseCatalogQuestionIds(markdown) };
}

function formatAnswerSummary(question) {
  switch (question.kind) {
    case 'distance':
      return `${question.targetKm.toLocaleString('en-US')} km (${question.bodies[0].name} -> ${question.bodies[1].name})`;
    case 'speed':
      return `${question.targetKmS} km/s [${question.preset}] (${question.subject.name})`;
    case 'choice':
      return question.options[question.correctIndex];
    case 'what-if':
      return `${question.options[question.correctIndex]} [${question.scenario}]`;
    default:
      return '';
  }
}

if (command === 'status') {
  const catalog = loadCatalogIds();
  const summary = summarizeQuestionBank(ALL_QUESTIONS);

  if (asJson) {
    console.log(
      JSON.stringify(
        {
          ...summary,
          batchesCount: QUESTION_BATCHES.length,
          batchQuestionsCount: BATCH_QUESTIONS.length,
          catalogCount: catalog.ids.length,
        },
        null,
        2,
      ),
    );
    process.exit(0);
  }

  console.log(`=== Cosmic Scale Question Bank Status ===`);
  console.log(
    `Łącznie pytań w kodzie: ${summary.total} (bazowe: ${summary.total - BATCH_QUESTIONS.length}, paczki AI: ${BATCH_QUESTIONS.length} w ${QUESTION_BATCHES.length} plikach)`,
  );
  console.log(
    `Wpisy w docs/QUESTION-CATALOG.md: ${catalog.exists ? catalog.ids.length : 'BRAK PLIKU'}`,
  );
  console.log(
    `Następne wolne ID: distance=${summary.nextIds.distance}, speed=${summary.nextIds.speed}, choice=${summary.nextIds.choice}, what-if=${summary.nextIds['what-if']}`,
  );
  console.log(`\nRozkład wg trybu (kind):`);
  for (const [kind, count] of Object.entries(summary.byKind)) {
    console.log(`  - ${kind.padEnd(10)} ${String(count).padStart(4)}`);
  }
  console.log(`\nRozkład wg kategorii (cel: min. 10 na kategorię):`);
  for (const [cat, count] of Object.entries(summary.byCategory)) {
    const marker = count < 10 ? '  <-- DO UZUPEŁNIENIA (<10)' : '';
    console.log(`  - ${cat.padEnd(16)} ${String(count).padStart(4)}${marker}`);
  }
  console.log(`\nRozkład wg trudności:`);
  for (const level of DIFFICULTY_LEVELS) {
    console.log(
      `  - d${level} (${DIFFICULTY_NAMES[level].padEnd(10)}): ${String(summary.byDifficulty[level]).padStart(4)}`,
    );
  }
  console.log(
    `\nNajmniejsze pule (kind + difficulty, bez 1:distance i 1:speed) — priorytet dla nowych pytań:`,
  );
  for (const pool of summary.priorityPools.slice(0, 8)) {
    console.log(
      `  - ${pool.kind.padEnd(9)} d${pool.difficulty} (${DIFFICULTY_NAMES[pool.difficulty]}): ${pool.count} pytań`,
    );
  }
  process.exit(0);
}

if (command === 'search') {
  const query = positional.slice(1).join(' ');
  let results = searchQuestions(ALL_QUESTIONS, query);
  if (kvFlags.kind) {
    results = results.filter((q) => q.kind === kvFlags.kind);
  }
  if (kvFlags.category) {
    results = results.filter((q) => q.category === kvFlags.category);
  }
  if (kvFlags.difficulty) {
    const diff = Number.parseInt(kvFlags.difficulty, 10);
    results = results.filter((q) => q.difficulty === diff);
  }

  if (asJson) {
    console.log(JSON.stringify(results, null, 2));
    process.exit(0);
  }

  console.log(
    `Wyniki wyszukiwania (${results.length} z ${ALL_QUESTIONS.length}) dla "${query || '*'}":`,
  );
  for (const q of results) {
    console.log(
      `  [${q.id}] (${q.kind} | ${q.category} | d${q.difficulty}) ${q.prompt}\n` +
        `        -> ${formatAnswerSummary(q)} | ${q.source}`,
    );
  }
  process.exit(0);
}

if (command === 'check') {
  const strictBalance = flags.has('--strict-balance');
  const catalog = loadCatalogIds();
  const audit = auditQuestionBank(ALL_QUESTIONS, {
    catalogIds: catalog.exists ? catalog.ids : undefined,
    strictBalance,
  });

  const errors = [...audit.errors];
  if (!catalog.exists) {
    errors.push('Missing docs/QUESTION-CATALOG.md');
  }
  for (const dupId of catalog.duplicates) {
    errors.push(`${dupId}: duplicated row in docs/QUESTION-CATALOG.md`);
  }

  for (const difficulty of DIFFICULTY_LEVELS) {
    try {
      for (let seed = 1; seed <= 25; seed += 1) {
        const session = pickSessionQuestions(seed, [], difficulty);
        if (
          session.length !== 5 ||
          session.some((question) => question.difficulty !== difficulty)
        ) {
          errors.push(
            `pickSessionQuestions(${seed}, [], ${difficulty}) returned invalid session for ${DIFFICULTY_NAMES[difficulty]}`,
          );
          break;
        }
      }
    } catch (err) {
      errors.push(
        `pickSessionQuestions(difficulty=${difficulty} ${DIFFICULTY_NAMES[difficulty]}) failed: ${err instanceof Error ? err.message : String(err)}`,
      );
    }
  }

  const valid = errors.length === 0;

  if (asJson) {
    console.log(JSON.stringify({ ...audit, valid, errors }, null, 2));
    process.exit(valid ? 0 : 1);
  }

  if (audit.warnings.length > 0) {
    console.log(`Ostrzeżenia (${audit.warnings.length}):`);
    for (const warning of audit.warnings) {
      console.log(`  [WARN] ${warning}`);
    }
  }

  if (!valid) {
    console.error(`Błędy walidacji bazy pytań (${errors.length}):`);
    for (const error of errors) {
      console.error(`  [ERR]  ${error}`);
    }
    process.exit(1);
  }

  console.log(
    `OK: zwalidowano ${audit.summary.total} pytań, spójność z docs/QUESTION-CATALOG.md (${catalog.ids.length} wpisów) oraz losowanie sesji.`,
  );
  process.exit(0);
}

console.error(
  `Nieznana komenda "${command}". Użyj: status | search <fraza> | check [--strict-balance]`,
);
process.exit(1);
