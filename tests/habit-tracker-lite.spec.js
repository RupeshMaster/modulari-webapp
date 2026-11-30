const { test, expect } = require('@playwright/test');
const { openApp, reloadApp, stored } = require('./helpers');

const KEY = 'habit_tracker_data';
// Pacific time is behind UTC, so its evening already falls on the next UTC day.
test.use({ timezoneId: 'America/Los_Angeles' });

const streak = (page) => page.locator('.habit-meta');
const check = (page) => page.locator('.check-btn');

async function visitAt(page, localTime) {
  await page.clock.setFixedTime(new Date(localTime));
  await reloadApp(page);
}

async function startWithHabit(page, localTime) {
  await page.clock.install({ time: new Date(localTime) });
  await openApp(page, 'HabitTrackerLite.html');
  await page.fill('#habitName', 'Read');
  await page.click('#habitForm button');
  await expect(streak(page)).toHaveText('Streak: 0 day(s)');
}

test('a habit checked in the evening is saved under the local day', async ({ page }) => {
  await startWithHabit(page, '2026-11-30T18:00:00-08:00');
  await check(page).click();

  expect(await stored(page, KEY)).toEqual([{ name: 'Read', streak: 1, lastCheck: '2026-11-30' }]);
  await expect(check(page)).toBeDisabled();
});

test('a habit checked in the evening can be checked again the next morning', async ({ page }) => {
  await startWithHabit(page, '2026-11-30T18:00:00-08:00');
  await check(page).click();

  await visitAt(page, '2026-12-01T08:00:00-08:00');
  await expect(check(page)).toBeEnabled();
  await expect(check(page)).toHaveText('Mark Done');
  await check(page).click();
  await expect(streak(page)).toHaveText('Streak: 2 day(s)');
});

test('evening check-ins on consecutive days build the streak', async ({ page }) => {
  await startWithHabit(page, '2026-11-28T20:00:00-08:00');
  await check(page).click();
  await visitAt(page, '2026-11-29T20:00:00-08:00');
  await check(page).click();
  await visitAt(page, '2026-11-30T20:00:00-08:00');
  await check(page).click();
  await expect(streak(page)).toHaveText('Streak: 3 day(s)');
});

test('a missed day shows the streak as over and the next check starts at one', async ({ page }) => {
  await startWithHabit(page, '2026-11-26T09:00:00-08:00');
  await check(page).click();
  await visitAt(page, '2026-11-27T09:00:00-08:00');
  await check(page).click();
  await expect(streak(page)).toHaveText('Streak: 2 day(s)');

  await visitAt(page, '2026-11-30T09:00:00-08:00');
  await expect(streak(page)).toHaveText('Streak: 0 day(s)');
  await check(page).click();
  await expect(streak(page)).toHaveText('Streak: 1 day(s)');
});

test('a habit name made only of spaces is not added', async ({ page }) => {
  await openApp(page, 'HabitTrackerLite.html');
  await page.fill('#habitName', '   ');
  await page.click('#habitForm button');

  await expect(page.locator('.habit')).toHaveCount(0);
  expect(await stored(page, KEY)).toBeNull();
});
