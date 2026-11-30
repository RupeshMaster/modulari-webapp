const { test, expect } = require('@playwright/test');
const fs = require('fs');
const path = require('path');
const { ROOT, appFiles, openApp } = require('./helpers');

const appLinks = (page) => page.locator('.apps .app a');
const shownNames = (page) => page.locator('.apps .app:visible .name');

test.describe('index.html', () => {
  test('links to every app exactly once, and to nothing that is missing', async ({ page }) => {
    const errors = await openApp(page, 'index.html');
    const hrefs = await appLinks(page).evaluateAll((links) => links.map((a) => a.getAttribute('href')));

    expect([...hrefs].sort()).toEqual(appFiles());
    await expect(page.locator('header p')).toContainText(`${appFiles().length} single-file apps`);
    expect(errors).toEqual([]);
  });

  test('a link opens the app', async ({ page }) => {
    await openApp(page, 'index.html');
    await page.getByRole('link', { name: /NotePad/ }).click();
    await expect(page).toHaveTitle(/NotePad/);
    await expect(page.locator('#addBtn')).toBeVisible();
  });

  test('the search box narrows the list by name and by description', async ({ page }) => {
    await openApp(page, 'index.html');
    const search = page.getByLabel('Find an app');

    await search.fill('habit');
    await expect(shownNames(page)).toHaveText(['HabitTracker', 'HabitTracker Lite']);
    await expect(page.locator('section.group:visible h2')).toHaveText(['Habits and fitness']);

    await search.fill('  RATING book ');
    await expect(shownNames(page)).toHaveText(['BookLog']);

    await search.fill('');
    await expect(shownNames(page)).toHaveCount(appFiles().length);
    await expect(page.locator('#noMatch')).toBeHidden();
  });

  test('a search with no match says so', async ({ page }) => {
    await openApp(page, 'index.html');
    await page.getByLabel('Find an app').fill('spreadsheet');

    await expect(shownNames(page)).toHaveCount(0);
    await expect(page.locator('section.group:visible')).toHaveCount(0);
    await expect(page.locator('#noMatch')).toBeVisible();
  });

  test('the name shown for an app is the one the app gives itself', async ({ page }) => {
    await openApp(page, 'index.html');
    const listed = await appLinks(page).evaluateAll((links) => links.map((a) => ({
      href: a.getAttribute('href'),
      name: a.querySelector('.name').textContent,
    })));

    for (const { href, name } of listed) {
      await openApp(page, href);
      const title = await page.title();
      expect(title.replace(/\s+/g, ' '), `${href} is listed as "${name}"`).toContain(name.replace(/\s+/g, ' '));
    }
  });

  for (const width of [320, 360, 768]) {
    test(`fits a ${width}px screen`, async ({ page }) => {
      await page.setViewportSize({ width, height: 800 });
      await openApp(page, 'index.html');
      const overflow = await page.evaluate(() => document.documentElement.scrollWidth - window.innerWidth);
      expect(overflow).toBeLessThanOrEqual(0);
    });
  }
});

test.describe('README.md', () => {
  const readme = fs.readFileSync(path.join(ROOT, 'README.md'), 'utf8');
  // Markdown links to local .html files, e.g. [`NotePad.html`](NotePad.html)
  const linked = [...readme.matchAll(/\]\(([^)\s]+\.html)\)/g)].map((m) => m[1]).filter((target) => !target.includes('://'));

  test('lists every app exactly once', () => {
    expect(linked.filter((f) => f !== 'index.html').sort()).toEqual(appFiles());
  });

  test('links only to files that exist', () => {
    for (const file of linked) {
      expect(fs.existsSync(path.join(ROOT, file)), `${file} is linked from the README`).toBe(true);
    }
  });

  test('states the number of apps there really are', () => {
    expect(readme).toContain(`**${appFiles().length} stand‑alone, single‑file web applications**`);
  });
});
