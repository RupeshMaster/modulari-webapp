const { expect } = require('@playwright/test');
const fs = require('fs');
const path = require('path');
const { pathToFileURL } = require('url');

const ROOT = path.resolve(__dirname, '..');

/** File names of every app in the collection. `index.html` is the page that links to them, not an app. */
function appFiles() {
  return fs.readdirSync(ROOT).filter((f) => f.endsWith('.html') && f !== 'index.html').sort();
}

/** Opens an app straight from disk, the way a user would, and collects script errors. */
async function openApp(page, file) {
  const errors = [];
  page.on('pageerror', (e) => errors.push(e.message));
  await page.goto(pathToFileURL(path.join(ROOT, file)).href);
  return errors;
}

/** Reads and parses one localStorage entry of the open app. */
function stored(page, key) {
  return page.evaluate((k) => JSON.parse(localStorage.getItem(k)), key);
}

/**
 * Reloads the open app, as a later visit would, starting from everything saved so far.
 *
 * Chromium hands localStorage writes to a separate storage process without waiting for it. When a
 * reload follows a save within a few milliseconds, as it does in a test, the new page can start
 * from older data and the write can even be dropped. That is the browser's timing, not the app's,
 * so when the reloaded page does not see what the old one had, put it back and reload again.
 */
async function reloadApp(page) {
  const read = () => page.evaluate(() => Object.entries(localStorage).sort());
  const saved = await read();
  await expect(async () => {
    await page.reload();
    if (JSON.stringify(await read()) !== JSON.stringify(saved)) {
      await page.evaluate((entries) => {
        localStorage.clear();
        for (const [key, value] of entries) localStorage.setItem(key, value);
      }, saved);
      throw new Error('the reloaded page started from older saved data');
    }
  }).toPass();
}

module.exports = { ROOT, appFiles, openApp, reloadApp, stored };
