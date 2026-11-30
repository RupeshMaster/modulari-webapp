const { test, expect } = require('@playwright/test');
const { openApp, reloadApp, stored } = require('./helpers');

const KEY = 'habittracker_items';
test.use({ timezoneId: 'America/Los_Angeles' });

const streak = (page) => page.locator('.habit .meta');
const toggle = (page) => page.locator('.habit button[data-action=toggle]');

/** Moves the clock to the given local time and reopens the app, as on a later visit. */
async function visitAt(page, localTime) {
  await page.clock.setFixedTime(new Date(localTime));
  await reloadApp(page);
}

async function startWithHabit(page, localTime) {
  await page.clock.install({ time: new Date(localTime) });
  await openApp(page, 'HabitTracker.html');
  await page.fill('#habitName', 'Run');
  await page.click('#addBtn');
  await expect(streak(page)).toHaveText('Streak: 0 days');
}

test('marking a habit done on consecutive days builds the streak', async ({ page }) => {
  await startWithHabit(page, '2026-11-28T09:00:00-08:00');
  await toggle(page).click();
  await expect(streak(page)).toHaveText('Streak: 1 day');
  await expect(page.locator('.habit')).toHaveClass(/done/);

  await visitAt(page, '2026-11-29T09:00:00-08:00');
  await expect(toggle(page)).toHaveText('Mark Done');
  await expect(page.locator('.habit')).not.toHaveClass(/done/);
  await expect(streak(page)).toHaveText('Streak: 1 day');
  await toggle(page).click();
  await expect(streak(page)).toHaveText('Streak: 2 days');

  await visitAt(page, '2026-11-30T21:30:00-08:00');
  await toggle(page).click();
  await expect(streak(page)).toHaveText('Streak: 3 days');
  expect(await stored(page, KEY)).toEqual([{ name: 'Run', streak: 3, lastDone: '2026-11-30' }]);
});

test('a habit done today stays done after a reload the same day', async ({ page }) => {
  await startWithHabit(page, '2026-11-30T08:00:00-08:00');
  await toggle(page).click();

  await visitAt(page, '2026-11-30T23:00:00-08:00');
  await expect(toggle(page)).toHaveText('Mark Undone');
  await expect(streak(page)).toHaveText('Streak: 1 day');
});

test('missing a day ends the streak', async ({ page }) => {
  await startWithHabit(page, '2026-11-26T09:00:00-08:00');
  await toggle(page).click();
  await visitAt(page, '2026-11-27T09:00:00-08:00');
  await toggle(page).click();
  await expect(streak(page)).toHaveText('Streak: 2 days');

  await visitAt(page, '2026-11-29T09:00:00-08:00');
  await expect(streak(page)).toHaveText('Streak: 0 days');
  await toggle(page).click();
  await expect(streak(page)).toHaveText('Streak: 1 day');
});

test('Mark Undone takes back only today', async ({ page }) => {
  await startWithHabit(page, '2026-11-29T09:00:00-08:00');
  await toggle(page).click();
  await visitAt(page, '2026-11-30T09:00:00-08:00');
  await toggle(page).click();
  await expect(streak(page)).toHaveText('Streak: 2 days');

  await toggle(page).click();
  await expect(toggle(page)).toHaveText('Mark Done');
  await expect(streak(page)).toHaveText('Streak: 1 day');

  await toggle(page).click();
  await expect(streak(page)).toHaveText('Streak: 2 days');
});

test('habits saved by the older version load as not done', async ({ page }) => {
  await page.clock.install({ time: new Date('2026-11-30T09:00:00-08:00') });
  await openApp(page, 'HabitTracker.html');
  await page.evaluate((key) => {
    localStorage.setItem(key, JSON.stringify([{ name: 'Read', done: true, streak: 1 }]));
  }, KEY);
  await reloadApp(page);

  await expect(page.locator('.habit h3')).toHaveText('Read');
  await expect(toggle(page)).toHaveText('Mark Done');
  await expect(streak(page)).toHaveText('Streak: 0 days');
});
