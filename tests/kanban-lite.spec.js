const { test, expect } = require('@playwright/test');
const { openApp } = require('./helpers');

// The board starts with two sample cards: "Welcome to KanbanLite" (tag intro)
// and "Add your first task" (tag getting-started).
const cardTitles = (page) => page.locator('#board .card');

test('the tag filter narrows the board and keeps its selection', async ({ page }) => {
  await openApp(page, 'KandamLite.html');
  await expect(cardTitles(page)).toHaveCount(2);

  await page.selectOption('#filterTag', 'intro');
  await expect(cardTitles(page)).toHaveCount(1);
  await expect(cardTitles(page)).toContainText('Welcome to KanbanLite');
  await expect(page.locator('#filterTag')).toHaveValue('intro');

  await page.selectOption('#filterTag', '');
  await expect(cardTitles(page)).toHaveCount(2);
});

test('the tag filter stays on after another task is added', async ({ page }) => {
  await openApp(page, 'KandamLite.html');
  await page.selectOption('#filterTag', 'intro');

  await page.click('#addTask');
  await page.fill('#title', 'Write docs');
  await page.fill('#tags', 'intro, docs');
  await page.getByRole('button', { name: 'Save' }).click();

  await expect(page.locator('#filterTag')).toHaveValue('intro');
  await expect(cardTitles(page)).toHaveCount(2);
  await expect(page.locator('#filterTag option')).toHaveText(['Tag: All', 'docs', 'getting-started', 'intro']);
});

test('the tag filter falls back to all when its last task is removed', async ({ page }) => {
  await openApp(page, 'KandamLite.html');
  await page.selectOption('#filterTag', 'intro');

  await page.locator('#board .card').getByRole('button', { name: 'Remove' }).click();

  await expect(page.locator('#filterTag')).toHaveValue('');
  await expect(cardTitles(page)).toHaveCount(1);
  await expect(cardTitles(page)).toContainText('Add your first task');
});
