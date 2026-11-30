const { test, expect } = require('@playwright/test');
const { openApp, reloadApp } = require('./helpers');

// Text a person might really type, plus markup that would run a script if it were parsed.
const TEXT = 'Tom & Jerry <3 <b>bold</b> <img src=x onerror="window.__ran=1">';

const apps = [
  {
    file: 'BookLog.html', list: '#bookList',
    fill: async (page) => {
      await page.fill('#title', TEXT);
      await page.fill('#author', TEXT);
      await page.selectOption('#status', 'Reading');
      await page.fill('#rating', '4');
    },
    shown: 2,
  },
  {
    file: 'FitTrack.html', list: '#workoutList',
    fill: async (page) => {
      await page.fill('#date', '2026-11-30');
      await page.selectOption('#type', 'Cardio');
      await page.fill('#duration', '30');
      await page.fill('#notes', TEXT);
    },
    shown: 1,
  },
  {
    file: 'FoodBook.html', list: '#recipeList',
    fill: async (page) => {
      await page.fill('#title', TEXT);
      await page.fill('#ingredients', TEXT);
      await page.fill('#instructions', TEXT);
    },
    shown: 3,
  },
  {
    file: 'MovieVault.html', list: '#movieList',
    fill: async (page) => {
      await page.fill('#title', TEXT);
      await page.fill('#director', TEXT);
      await page.selectOption('#status', 'Watched');
      await page.fill('#rating', '5');
    },
    shown: 2,
  },
  {
    file: 'MusicBox.html', list: '#trackList',
    fill: async (page) => {
      await page.fill('#title', TEXT);
      await page.fill('#artist', TEXT);
      await page.fill('#album', TEXT);
      await page.fill('#playlist', TEXT);
    },
    shown: 4,
  },
  {
    file: 'TravelJournal.html', list: '#entryList',
    fill: async (page) => {
      await page.fill('#location', TEXT);
      await page.fill('#date', '2026-11-30');
      await page.fill('#notes', TEXT);
    },
    shown: 2,
  },
];

async function expectShownAsText(page, app) {
  const list = page.locator(app.list);
  await expect(list.locator('> *')).toHaveCount(1);
  const text = await list.innerText();
  expect(text.split(TEXT).length - 1).toBe(app.shown);
  await expect(list.locator('img, b')).toHaveCount(0);
  expect(await page.evaluate(() => window.__ran)).toBeUndefined();
}

for (const app of apps) {
  test(`${app.file} shows typed text as text, never as HTML`, async ({ page }) => {
    const errors = await openApp(page, app.file);
    await app.fill(page);
    await page.click('form button[type=submit]');
    await expectShownAsText(page, app);

    await reloadApp(page);
    await expectShownAsText(page, app);
    expect(errors).toEqual([]);
  });
}
