import { expect, test } from '@playwright/test';
import { pickSessionQuestions } from '../src/app/core/data/questions/question-bank';
import { convertKmToUnit } from '../src/app/core/math/unit-converter';
import { SCORE_STORAGE_KEY } from '../src/app/core/storage/score-storage';

const seed = 24;

test('completes a seeded mobile quiz and keeps the new record in the menu', async ({ page }) => {
  const questions = pickSessionQuestions(seed);
  expect(questions).toHaveLength(5);
  expect(new Set(questions.map(({ kind }) => kind))).toEqual(
    new Set(['distance', 'speed', 'choice', 'what-if']),
  );

  await page.clock.setFixedTime(new Date(seed));
  await page.goto('/');
  const record = page.getByRole('status');
  await expect(record).toHaveText('0 pkt');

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
      await expect(reveal.getByText('1000', { exact: true })).toBeVisible();
      if (question.kind === 'what-if') {
        await expect(reveal.getByRole('heading', { name: 'Teoria' })).toBeVisible();
      }
      const next = index === questions.length - 1 ? 'Wynik' : 'Dalej';
      await reveal.getByRole('button', { name: next, exact: true }).tap();
    });
  }

  await expect(page.getByRole('heading', { name: 'Twój wynik' })).toHaveAccessibleDescription(
    '5000 na 5000 punktów. Nowy rekord!',
  );
  await expect(
    page.getByRole('region', { name: 'Twoje odpowiedzi' }).getByRole('listitem'),
  ).toHaveCount(5);
  const saved = await page.evaluate(
    (key) => JSON.parse(localStorage.getItem(key) ?? 'null') as unknown,
    SCORE_STORAGE_KEY,
  );
  expect(saved).toEqual({
    version: 1,
    bestScore: 5000,
    sessions: [{ score: 5000, questionIds: questions.map(({ id }) => id) }],
  });

  await page.getByRole('button', { name: 'Menu', exact: true }).tap();
  await expect(start).toBeVisible();
  await expect(record).toHaveText('5000 pkt');
  await page.reload();
  await expect(start).toBeVisible();
  await expect(record).toHaveText('5000 pkt');
});
