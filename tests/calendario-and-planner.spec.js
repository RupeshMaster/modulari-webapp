const { test, expect } = require('@playwright/test');
const { openApp, reloadApp, stored } = require('./helpers');

const KEY = 'calendar_events_v1';
const DAY = '2026-11-20';

const dayCell = (page, day) => page.locator('#calendar .day').filter({ has: page.locator('header', { hasText: new RegExp(`^${day}$`) }) });
const eventsOn = (page, day) => dayCell(page, day).locator('.event');

async function open(page) {
  await page.clock.install({ time: new Date(2026, 10, 15, 12) });
  const errors = await openApp(page, 'CalendarioAndPlanner.html');
  await expect(page.locator('#monthYear')).toHaveText('November 2026');
  return errors;
}

async function addEvent(page, day, { title, time = '', desc = '' }) {
  await dayCell(page, day).locator('header').click();
  await expect(page.locator('#modalTitle')).toHaveText('New event');
  await page.fill('#eventTitle', title);
  await page.fill('#eventDesc', desc);
  await page.fill('#eventTime', time);
  await page.getByRole('button', { name: 'Save' }).click();
  await expect(page.locator('#eventModal')).toBeHidden();
}

test('a day can hold several events, shown in time order', async ({ page }) => {
  const errors = await open(page);
  await addEvent(page, 20, { title: 'Dentist', time: '10:30' });
  await addEvent(page, 20, { title: 'Dinner', time: '19:00' });
  await addEvent(page, 20, { title: 'Gym', time: '08:00' });
  await addEvent(page, 20, { title: 'Anna’s birthday' });

  await expect(eventsOn(page, 20)).toHaveText(['Anna’s birthday', '08:00 Gym', '10:30 Dentist', '19:00 Dinner']);
  expect((await stored(page, KEY))[DAY].map((e) => e.title)).toEqual(['Anna’s birthday', 'Gym', 'Dentist', 'Dinner']);

  await reloadApp(page);
  await expect(eventsOn(page, 20)).toHaveCount(4);
  expect(errors).toEqual([]);
});

test('clicking an event edits that event and leaves the others alone', async ({ page }) => {
  await open(page);
  await addEvent(page, 20, { title: 'Dentist', time: '10:30', desc: '12 Main Street' });
  await addEvent(page, 20, { title: 'Dinner', time: '19:00' });

  await eventsOn(page, 20).filter({ hasText: 'Dentist' }).click();
  await expect(page.locator('#modalTitle')).toHaveText('Edit event');
  await expect(page.locator('#eventTitle')).toHaveValue('Dentist');
  await expect(page.locator('#eventDesc')).toHaveValue('12 Main Street');
  await expect(page.locator('#eventTime')).toHaveValue('10:30');

  await page.fill('#eventTitle', 'Dentist (moved)');
  await page.fill('#eventTime', '20:15');
  await page.getByRole('button', { name: 'Save' }).click();
  await expect(eventsOn(page, 20)).toHaveText(['19:00 Dinner', '20:15 Dentist (moved)']);
});

test('deleting an event removes only that event', async ({ page }) => {
  await open(page);
  await addEvent(page, 20, { title: 'Dentist', time: '10:30' });
  await addEvent(page, 20, { title: 'Dinner', time: '19:00' });

  await eventsOn(page, 20).filter({ hasText: 'Dentist' }).click();
  await page.getByRole('button', { name: 'Delete' }).click();
  await expect(eventsOn(page, 20)).toHaveText(['19:00 Dinner']);

  await eventsOn(page, 20).click();
  await page.getByRole('button', { name: 'Delete' }).click();
  await expect(eventsOn(page, 20)).toHaveCount(0);
  expect(await stored(page, KEY)).toEqual({});
});

test('the new-event form has no delete button and cancelling adds nothing', async ({ page }) => {
  await open(page);
  await addEvent(page, 20, { title: 'Dentist', time: '10:30' });

  await dayCell(page, 20).locator('header').click();
  await expect(page.locator('#eventTitle')).toHaveValue('');
  await expect(page.getByRole('button', { name: 'Delete' })).toBeHidden();
  await page.getByRole('button', { name: 'Cancel' }).click();
  await expect(eventsOn(page, 20)).toHaveText(['10:30 Dentist']);
});

test('an event shows its description as a tooltip', async ({ page }) => {
  await open(page);
  await addEvent(page, 20, { title: 'Dentist', desc: '12 Main Street, bring the X-rays' });
  await expect(eventsOn(page, 20)).toHaveAttribute('title', '12 Main Street, bring the X-rays');
});

test('an event whose title is only spaces is not saved', async ({ page }) => {
  await open(page);
  await dayCell(page, 20).locator('header').click();
  await page.fill('#eventTitle', '   ');
  await page.getByRole('button', { name: 'Save' }).click();

  await expect(page.locator('#eventModal')).toBeVisible();
  expect(await stored(page, KEY)).toBeNull();
});
