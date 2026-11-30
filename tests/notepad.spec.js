const { test, expect } = require('@playwright/test');
const { openApp, stored } = require('./helpers');

const KEY = 'notepad_notes';
const titles = (page) => page.locator('#list .card h3');

async function addNote(page, { title = '', tags = '', content = '' }) {
  await page.fill('#title', title);
  await page.fill('#tags', tags);
  await page.fill('#content', content);
  await page.click('#addBtn');
}

async function addTwo(page) {
  await addNote(page, { title: 'Report', tags: 'work', content: 'quarterly numbers' });
  await addNote(page, { title: 'Groceries', tags: 'home, food', content: 'eggs' });
  await expect(titles(page)).toHaveCount(2);
}

test('the tag filter narrows the list and keeps its selection', async ({ page }) => {
  await openApp(page, 'NotePad.html');
  await addTwo(page);

  await page.selectOption('#filterTag', 'home');
  await expect(titles(page)).toHaveText(['Groceries']);
  await expect(page.locator('#filterTag')).toHaveValue('home');

  await page.selectOption('#filterTag', '');
  await expect(titles(page)).toHaveCount(2);
});

test('the tag filter survives pinning a note', async ({ page }) => {
  await openApp(page, 'NotePad.html');
  await addTwo(page);

  await page.selectOption('#filterTag', 'work');
  await page.getByRole('button', { name: 'Pin', exact: true }).click();
  await expect(page.locator('#filterTag')).toHaveValue('work');
  await expect(titles(page)).toHaveText(['Report']);
});

test('the tag filter falls back to all when its last note is deleted', async ({ page }) => {
  await openApp(page, 'NotePad.html');
  await addTwo(page);

  await page.selectOption('#filterTag', 'work');
  await page.getByRole('button', { name: 'Delete' }).click();
  await expect(page.locator('#filterTag')).toHaveValue('');
  await expect(titles(page)).toHaveText(['Groceries']);
});

test('a note with no title and no content is not added', async ({ page }) => {
  await openApp(page, 'NotePad.html');
  await addNote(page, { title: '   ', tags: 'work', content: '  ' });

  await expect(titles(page)).toHaveCount(0);
  expect(await stored(page, KEY)).toBeNull();
});

test('a note with only content is saved as Untitled', async ({ page }) => {
  await openApp(page, 'NotePad.html');
  await addNote(page, { content: 'call the plumber' });

  await expect(titles(page)).toHaveText(['Untitled']);
  expect((await stored(page, KEY))[0]).toMatchObject({ title: 'Untitled', content: 'call the plumber' });
});
