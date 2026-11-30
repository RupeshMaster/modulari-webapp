const { test, expect } = require('@playwright/test');
const { openApp } = require('./helpers');

// Every question has three answers and the second one is correct.
async function answerAll(page, answerIndex) {
  for (let i = 0; i < 3; i++) {
    await page.locator('#quiz button').nth(answerIndex).click();
    // The next question appears after a short pause that shows the right answer.
    await page.clock.runFor(1300);
  }
}

test('the quiz can be played again after it ends', async ({ page }) => {
  await page.clock.install();
  const errors = await openApp(page, 'QuizOffline.html');
  const firstQuestion = await page.locator('#quiz h2').innerText();

  await answerAll(page, 1);
  await expect(page.locator('#quiz h2')).toHaveText('Finito!');
  await expect(page.locator('#quiz p')).toHaveText('Punteggio: 3/3');

  await page.getByRole('button', { name: 'Ricomincia' }).click();
  await expect(page.locator('#quiz h2')).toHaveText(firstQuestion);
  await expect(page.locator('#quiz button')).toHaveCount(3);
  await expect(page.locator('#score')).toHaveText('');

  await answerAll(page, 0);
  await expect(page.locator('#quiz p')).toHaveText('Punteggio: 0/3');
  expect(errors).toEqual([]);
});
