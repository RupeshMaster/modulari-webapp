const { test, expect } = require('@playwright/test');
const { appFiles, openApp } = require('./helpers');

/**
 * Form fields on the page that a screen reader would announce without a name.
 * A placeholder does not count: it vanishes once something is typed, and selects and
 * date fields have none.
 */
function unnamedFields(page) {
  return page.evaluate(() => [...document.querySelectorAll('input, select, textarea')]
    .filter((el) => el.type !== 'hidden')
    .filter((el) => !(el.labels && el.labels.length)
      && !(el.getAttribute('aria-label') || '').trim()
      && !el.getAttribute('aria-labelledby'))
    .map((el) => `${el.tagName.toLowerCase()}#${el.id}`));
}

for (const file of appFiles()) {
  test(`${file} gives every form field a name`, async ({ page }) => {
    await openApp(page, file);
    expect(await unnamedFields(page)).toEqual([]);
  });
}

test('NotePad names the fields of the edit form', async ({ page }) => {
  await openApp(page, 'NotePad.html');
  await page.getByLabel('Title', { exact: true }).fill('Report');
  await page.getByLabel('Note', { exact: true }).fill('numbers');
  await page.click('#addBtn');
  await page.getByRole('button', { name: 'Edit' }).click();

  await expect(page.locator('#e_title')).toBeVisible();
  expect(await unnamedFields(page)).toEqual([]);
});

test('WeatherNow names the fields of the edit form', async ({ page }) => {
  await openApp(page, 'WeatherNow.html');
  await page.getByLabel('City', { exact: true }).fill('Rome');
  await page.getByLabel('Temperature', { exact: true }).fill('20');
  await page.click('#addBtn');
  await page.getByRole('button', { name: 'Edit' }).click();

  await expect(page.locator('#e_city')).toBeVisible();
  expect(await unnamedFields(page)).toEqual([]);
});

test('fields without a placeholder can be found by their name', async ({ page }) => {
  await openApp(page, 'FitTrack.html');
  await page.getByLabel('Date').fill('2026-11-30');
  await page.getByLabel('Workout type').selectOption('Cardio');
  await page.getByLabel('Duration (minutes)').fill('30');
  await page.getByRole('button', { name: 'Add Workout' }).click();
  await expect(page.locator('#workoutList .entry')).toContainText('2026-11-30 — Cardio');
});

test('CalendarioAndPlanner names the event fields in Italian', async ({ page }) => {
  await openApp(page, 'CalendarioAndPlanner.html');
  await page.locator('#calendar .day header').first().click();
  await page.getByLabel('Titolo').fill('Dentista');
  await page.getByLabel('Ora').fill('10:30');
  await page.getByRole('button', { name: 'Salva' }).click();
  await expect(page.locator('#calendar .event')).toHaveText(['10:30 Dentista']);
});

test('the delete button of a ToDoMinimal task has a name', async ({ page }) => {
  await openApp(page, 'ToDoMinimal.html');
  await page.getByLabel('Nuovo compito').fill('comprare il latte');
  await page.getByRole('button', { name: 'Aggiungi' }).click();

  await page.getByRole('button', { name: 'Elimina' }).click();
  await expect(page.locator('#todoList li')).toHaveCount(0);
});
