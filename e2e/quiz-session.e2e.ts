import { expect, test } from '@playwright/test';
import { pickSessionQuestions } from '../src/app/core/data/questions/question-bank';
import { convertKmToUnit } from '../src/app/core/math/unit-converter';
import type { DifficultyLevel } from '../src/app/core/questions/question.model';
import { SCORE_STORAGE_KEY } from '../src/app/core/storage/score-storage';

function findSeedWithAllKinds(difficulty: DifficultyLevel): number {
  for (let candidate = 1; candidate <= 500; candidate += 1) {
    const picked = pickSessionQuestions(candidate, [], difficulty);
    if (new Set(picked.map(({ kind }) => kind)).size === 4) {
      return candidate;
    }
  }
  throw new Error(`No seed found with all 4 question kinds for difficulty ${difficulty}`);
}

test('selects difficulty, completes a seeded mobile quiz, and keeps difficulty and record in the menu', async ({
  page,
}) => {
  const selectedDifficulty: DifficultyLevel = 3;
  const seed = findSeedWithAllKinds(selectedDifficulty);
  const questions = pickSessionQuestions(seed, [], selectedDifficulty);
  expect(questions).toHaveLength(5);
  expect(questions.every((question) => question.difficulty === selectedDifficulty)).toBe(true);

  await page.clock.setFixedTime(new Date(seed));
  await page.goto('/');
  const record = page.getByRole('status');
  await expect(record).toHaveText('0 pkt');

  const difficultyGroup = page.getByRole('radiogroup', { name: 'Poziom trudności' });
  const difficultyRadios = difficultyGroup.getByRole('radio');
  await expect(difficultyRadios).toHaveCount(4);
  await expect(difficultyGroup.locator('.difficulty-option .name')).toHaveText([
    'Kadet',
    'Odkrywca',
    'Ekspert',
    'Astrofizyk',
  ]);
  await expect(difficultyGroup.locator('.difficulty-option .level')).toHaveText([
    'Łatwy',
    'Średni',
    'Trudny',
    'Ekstremalny',
  ]);
  for (const avatar of await difficultyGroup.locator('.difficulty-option img').all()) {
    await expect(avatar).toBeVisible();
    expect(await avatar.evaluate((image: HTMLImageElement) => image.naturalWidth)).toBeGreaterThan(
      0,
    );
  }
  for (const option of await difficultyGroup.locator('.difficulty-option').all()) {
    const box = await option.boundingBox();
    expect(box?.height ?? 0).toBeGreaterThanOrEqual(44);
  }

  const kadet = difficultyGroup.getByRole('radio', { name: 'Kadet', exact: true });
  const odkrywca = difficultyGroup.getByRole('radio', { name: 'Odkrywca', exact: true });
  const ekspert = difficultyGroup.getByRole('radio', { name: 'Ekspert', exact: true });
  await expect(odkrywca).toBeChecked();

  await odkrywca.focus();
  await page.keyboard.press('ArrowLeft');
  await expect(kadet).toBeChecked();

  await ekspert.tap();
  await expect(ekspert).toBeChecked();

  const start = page.getByRole('button', { name: 'Start', exact: true });
  await start.evaluate((button) => {
    // The start handler XORs Date.now() with a random integer. Stub only that draw,
    // keeping the Three.js renderer and the rest of the app on the real RNG.
    button.addEventListener(
      'click',
      () => {
        const random = Math.random;
        Math.random = () => {
          Math.random = random;
          return 0;
        };
      },
      { capture: true, once: true },
    );
  });
  await start.tap();

  const progress = page.getByRole('progressbar', { name: 'Postęp quizu' });
  const stage = page.locator('[data-question-id]');

  for (const [index, question] of questions.entries()) {
    await test.step(`Round ${index + 1}: ${question.kind} (${question.id})`, async () => {
      await expect(progress).toHaveAttribute('aria-valuenow', String((index + 1) * 20));
      await expect(stage).toHaveAttribute('data-question-id', question.id);
      await expect(
        stage.getByRole('heading', { name: question.prompt, exact: true }),
      ).toBeVisible();

      switch (question.kind) {
        case 'distance':
          await stage
            .getByRole('textbox', { name: 'Odległość' })
            .fill(String(convertKmToUnit(question.targetKm, question.defaultUnit)));
          await stage.getByRole('button', { name: 'Sprawdź' }).tap();
          break;
        case 'speed':
          await stage.getByRole('radio', { name: 'km/s', exact: true }).tap();
          await stage.getByRole('textbox', { name: 'Prędkość' }).fill(String(question.targetKmS));
          await stage.getByRole('button', { name: 'Sprawdź' }).tap();
          break;
        case 'choice':
        case 'what-if': {
          if (question.kind === 'what-if') {
            await expect(stage.getByText('Co się stanie?', { exact: true })).toBeVisible();
          }
          const options = stage
            .getByRole('region', { name: 'Wybierz odpowiedź' })
            .getByRole('button');
          await expect(options).toHaveCount(4);
          const correct = options.nth(question.correctIndex);
          await expect(correct).toContainText(question.options[question.correctIndex]);
          await correct.tap();
          break;
        }
      }

      const reveal = stage.getByRole('region', { name: 'Podsumowanie rundy' });
      await expect(reveal.getByText('3000', { exact: true })).toBeVisible();
      if (question.kind === 'what-if') {
        await expect(reveal.getByRole('heading', { name: 'Teoria' })).toBeVisible();
      }
      const next = index === questions.length - 1 ? 'Wynik' : 'Dalej';
      await reveal.getByRole('button', { name: next, exact: true }).tap();
    });
  }

  await expect(page.getByRole('heading', { name: 'Twój wynik' })).toHaveAccessibleDescription(
    '15000 na 15000 punktów. Poziom Ekspert, mnożnik ×3. Nowy rekord poziomu!',
  );
  await expect(
    page.getByRole('region', { name: 'Twoje odpowiedzi' }).getByRole('listitem'),
  ).toHaveCount(5);
  const saved = await page.evaluate(
    (key) => JSON.parse(localStorage.getItem(key) ?? 'null') as unknown,
    SCORE_STORAGE_KEY,
  );
  expect(saved).toEqual({
    version: 2,
    bestScores: { 1: 0, 2: 0, 3: 15000, 4: 0 },
    sessions: [{ score: 15000, difficulty: 3, questionIds: questions.map(({ id }) => id) }],
  });

  await page.getByRole('button', { name: 'Menu', exact: true }).tap();
  await expect(start).toBeVisible();
  await expect(ekspert).toBeChecked();
  await expect(record).toHaveText('15000 pkt');
  await page.reload();
  await expect(start).toBeVisible();
  await expect(odkrywca).toBeChecked();
  await expect(record).toHaveText('0 pkt');
  await ekspert.tap();
  await expect(record).toHaveText('15000 pkt');
});
