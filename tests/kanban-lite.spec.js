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

test('clicking a card opens it for editing, as the sample task promises', async ({ page }) => {
  await openApp(page, 'KandamLite.html');
  const card = page.locator('#board .card', { hasText: 'Welcome to KanbanLite' });

  await card.locator('.title').click();
  await expect(page.locator('#taskModal')).toBeVisible();
  await expect(page.locator('#taskModalTitle')).toHaveText('Edit Task');
  await expect(page.locator('#title')).toHaveValue('Welcome to KanbanLite');
  await expect(page.locator('#desc')).toHaveValue(/Click a card to edit/);

  await page.fill('#title', 'Renamed');
  await page.getByRole('button', { name: 'Save' }).click();
  await expect(page.locator('#taskModal')).toBeHidden();
  await expect(page.locator('#board .card .title')).toHaveText(['Renamed', 'Add your first task']);
});

test('the Remove button on a card does not open the editor', async ({ page }) => {
  await openApp(page, 'KandamLite.html');
  await page.locator('#board .card', { hasText: 'Welcome to KanbanLite' }).getByRole('button', { name: 'Remove' }).click();

  await expect(page.locator('#taskModal')).toBeHidden();
  await expect(page.locator('#board .card')).toHaveCount(1);
});

test.describe('in a time zone behind UTC', () => {
  test.use({ timezoneId: 'America/Los_Angeles' });

  test('the sample task is due on the local day, also in the evening', async ({ page }) => {
    await page.clock.install({ time: new Date('2026-11-30T18:00:00-08:00') });
    await openApp(page, 'KandamLite.html');
    await expect(page.locator('#board .card', { hasText: 'Add your first task' })).toContainText('Due: 2026-11-30');
  });
});

test('a tag with an apostrophe is listed and filters as typed', async ({ page }) => {
  await openApp(page, 'KandamLite.html');
  await page.click('#addTask');
  await page.fill('#title', 'Call the plumber');
  await page.fill('#tags', "don't forget");
  await page.getByRole('button', { name: 'Save' }).click();

  await expect(page.locator('#filterTag option')).toHaveText(['Tag: All', "don't forget", 'getting-started', 'intro']);
  await page.selectOption('#filterTag', "don't forget");
  await expect(cardTitles(page)).toHaveCount(1);
  await expect(cardTitles(page)).toContainText('Call the plumber');
});
