const { test, expect } = require('@playwright/test');
const { openApp, reloadApp, stored } = require('./helpers');

const KEY = 'artgallery_items';
const titles = (page) => page.locator('#gallery .card h3');

async function addArtwork(page, { title, category = '', image = '' }) {
  await page.fill('#title', title);
  await page.fill('#category', category);
  await page.fill('#image', image);
  await page.click('#addBtn');
  await expect(titles(page).filter({ hasText: title })).toHaveCount(1);
  // createdAt is a millisecond timestamp and drives the default order
  await page.waitForTimeout(5);
}

async function addThree(page) {
  await addArtwork(page, { title: 'Alpha', category: 'oil', image: 'https://example.com/alpha.png' });
  await addArtwork(page, { title: 'Beta', category: 'ink', image: 'https://example.com/beta.png' });
  await addArtwork(page, { title: 'Gamma', category: 'oil', image: 'https://example.com/gamma.png' });
  await expect(titles(page)).toHaveText(['Gamma', 'Beta', 'Alpha']);
}

const storedTitles = async (page) => (await stored(page, KEY)).map((i) => i.title);

test('Delete removes the card it belongs to in the default newest-first order', async ({ page }) => {
  await openApp(page, 'ArtGallery.html');
  await addThree(page);

  await page.locator('#gallery .card', { hasText: 'Gamma' }).getByRole('button', { name: 'Delete' }).click();
  await expect(titles(page)).toHaveText(['Beta', 'Alpha']);
  expect(await storedTitles(page)).toEqual(['Alpha', 'Beta']);
});

test('Delete removes the right card while a search is active', async ({ page }) => {
  await openApp(page, 'ArtGallery.html');
  await addThree(page);

  await page.fill('#q', 'beta');
  await expect(titles(page)).toHaveText(['Beta']);
  await page.getByRole('button', { name: 'Delete' }).click();
  expect(await storedTitles(page)).toEqual(['Alpha', 'Gamma']);
});

test('Open opens the image of the card it belongs to', async ({ page }) => {
  await openApp(page, 'ArtGallery.html');
  await addThree(page);
  await page.evaluate(() => { window.open = (url) => { window.__opened = url; }; });

  await page.locator('#gallery .card', { hasText: 'Gamma' }).getByRole('button', { name: 'Open' }).click();
  expect(await page.evaluate(() => window.__opened)).toBe('https://example.com/gamma.png');
});

test('the category filter narrows the gallery and keeps its selection', async ({ page }) => {
  await openApp(page, 'ArtGallery.html');
  await addThree(page);

  await page.selectOption('#filterCat', 'oil');
  await expect(titles(page)).toHaveText(['Gamma', 'Alpha']);
  await expect(page.locator('#filterCat')).toHaveValue('oil');

  await page.selectOption('#filterCat', '');
  await expect(titles(page)).toHaveCount(3);
});

test('the category filter falls back to all when its last artwork is deleted', async ({ page }) => {
  await openApp(page, 'ArtGallery.html');
  await addThree(page);

  await page.selectOption('#filterCat', 'ink');
  await expect(titles(page)).toHaveText(['Beta']);
  await page.getByRole('button', { name: 'Delete' }).click();
  await expect(page.locator('#filterCat')).toHaveValue('');
  await expect(titles(page)).toHaveText(['Gamma', 'Alpha']);
});

test('artworks saved without an id can still be deleted', async ({ page }) => {
  await openApp(page, 'ArtGallery.html');
  await page.evaluate((key) => {
    localStorage.setItem(key, JSON.stringify([
      { title: 'Old one', createdAt: 1 },
      { title: 'Old two', createdAt: 2 },
    ]));
  }, KEY);
  await reloadApp(page);
  await expect(titles(page)).toHaveText(['Old two', 'Old one']);

  await page.locator('#gallery .card', { hasText: 'Old two' }).getByRole('button', { name: 'Delete' }).click();
  expect(await storedTitles(page)).toEqual(['Old one']);
});
