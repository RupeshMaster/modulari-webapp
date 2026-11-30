const { test, expect } = require('@playwright/test');
const fs = require('fs');
const path = require('path');
const { ROOT, appFiles, openApp } = require('./helpers');

// The collection's rule is English only. Some apps were first written in Italian;
// these words and accented vowels are what gave the leftovers away.
const ITALIAN = /[àèéìòù]|\b(aggiungi|elimina|salva|annulla|titolo|descrizione|punteggio|finito|ricomincia|precedente|successivo|evento|compito|licenza|monofile|gestisci|organizza|catalogare|nuovo|modifica)\b/i;

for (const file of [...appFiles(), 'index.html']) {
  test(`${file} is in English`, async ({ page }) => {
    await openApp(page, file);
    expect(await page.locator('html').getAttribute('lang')).toBe('en');

    const leftovers = fs.readFileSync(path.join(ROOT, file), 'utf8')
      .split('\n')
      .map((line, i) => `${i + 1}: ${line.trim()}`)
      .filter((line) => ITALIAN.test(line));
    expect(leftovers).toEqual([]);
  });
}

test('CalendarioAndPlanner names the month in English', async ({ page }) => {
  await page.clock.install({ time: new Date(2026, 0, 15, 12) });
  await openApp(page, 'CalendarioAndPlanner.html');
  await expect(page.locator('#monthYear')).toHaveText('January 2026');

  await page.getByRole('button', { name: 'Previous' }).click();
  await expect(page.locator('#monthYear')).toHaveText('December 2025');
  await page.getByRole('button', { name: 'Next' }).click();
  await page.getByRole('button', { name: 'Next' }).click();
  await expect(page.locator('#monthYear')).toHaveText('February 2026');
});

test('QuizOffline asks its questions in English and marks the right answers', async ({ page }) => {
  await page.clock.install();
  await openApp(page, 'QuizOffline.html');
  const answers = [
    ['What is the capital of France?', 'Paris'],
    ['In which year did the new millennium begin?', '2001'],
    ['Which planet is closest to the Sun?', 'Mercury'],
  ];

  for (const [question, answer] of answers) {
    await expect(page.locator('#quiz h2')).toHaveText(question);
    await page.getByRole('button', { name: answer, exact: true }).click();
    await expect(page.locator('#quiz button.correct')).toHaveText(answer);
    await page.clock.runFor(1300);
  }
  await expect(page.locator('#quiz h2')).toHaveText('Finished!');
  await expect(page.locator('#quiz p')).toHaveText('Score: 3/3');
  await expect(page.locator('#score')).toHaveText('Score: 3/3');
});

test('ToDoMinimal labels its controls in English', async ({ page }) => {
  await openApp(page, 'ToDoMinimal.html');
  await expect(page.locator('#todoInput')).toHaveAttribute('placeholder', 'Add a task...');
  await page.getByLabel('New task').fill('buy milk');
  await page.getByRole('button', { name: 'Add', exact: true }).click();
  await expect(page.getByRole('button', { name: 'Delete' })).toBeVisible();
});
